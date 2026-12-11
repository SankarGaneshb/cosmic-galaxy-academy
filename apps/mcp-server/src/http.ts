import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { MCP_CONTRACT_VERSION } from "@academy/contracts";
import { authorizeMcpHttpRequest } from "./auth.js";
import { createAcademyMcpServer } from "./server.js";

const PORT = Number(process.env.PORT ?? 3001);
const MAX_BODY_BYTES = 100 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 120;

const allowedOrigins = new Set(
  (process.env.ACADEMY_CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
);

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [key, entry] of rateBuckets) {
      if (now >= entry.resetAt) rateBuckets.delete(key);
    }
  }
  const bucket = rateBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT_MAX;
}

function applyCorsHeaders(reqOrigin: string | undefined, res: import("node:http").ServerResponse) {
  if (reqOrigin && allowedOrigins.has(reqOrigin)) {
    res.setHeader("Access-Control-Allow-Origin", reqOrigin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Authorization, Mcp-Session-Id");
}

const httpServer = createServer(async (req, res) => {
  applyCorsHeaders(req.headers.origin, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? "/", "http://localhost");

  if (url.pathname === "/healthz" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "ok",
        service: "cosmic-galaxy-academy-mcp",
        contractVersion: MCP_CONTRACT_VERSION,
        timestamp: new Date().toISOString()
      })
    );
    return;
  }

  if (url.pathname === "/mcp") {
    const auth = authorizeMcpHttpRequest(req);
    if (!auth.authorized) {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (auth.status === 401) {
        headers["WWW-Authenticate"] = 'Bearer realm="cosmic-galaxy-academy-mcp"';
      }
      res.writeHead(auth.status ?? 401, headers);
      res.end(JSON.stringify({ error: auth.error ?? "Unauthorized" }));
      return;
    }

    const clientIp = req.socket.remoteAddress ?? "unknown";
    if (isRateLimited(clientIp)) {
      res.writeHead(429, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Rate limit exceeded" }));
      return;
    }

    const contentLength = Number(req.headers["content-length"] ?? 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      res.writeHead(413, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Request body too large" }));
      return;
    }

    let receivedBytes = 0;
    let bodyLimitExceeded = false;
    req.on("data", (chunk: Buffer | string) => {
      receivedBytes += typeof chunk === "string" ? Buffer.byteLength(chunk) : chunk.length;
      if (!bodyLimitExceeded && receivedBytes > MAX_BODY_BYTES) {
        bodyLimitExceeded = true;
        if (!res.headersSent) {
          res.writeHead(413, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Request body too large" }));
        }
        req.destroy();
      }
    });

    const server = createAcademyMcpServer();
    const transport = new StreamableHTTPServerTransport({});
    res.on("close", () => {
      void transport.close();
      void server.close();
    });

    try {
      await server.connect(transport);
      await transport.handleRequest(req, res);
    } catch {
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Internal MCP transport error" }));
      }
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

httpServer.listen(PORT, () => {
  console.log(
    JSON.stringify({
      event: "mcp_http_listening",
      port: PORT,
      endpoints: ["/mcp", "/healthz"]
    })
  );
});
