import { createServer, type Server } from "node:http";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createAcademyMcpServer } from "@academy/mcp-server";
import { ACADEMY_UI_RESOURCES, loadMcpUiHtml } from "@academy/mcp-ui";
import type { AcademyResourceURI } from "@academy/contracts";

export interface SimulatedMcpHost {
  baseUrl: string;
  close: () => Promise<void>;
}

const VALID_URIS = new Set<string>(ACADEMY_UI_RESOURCES.map((r) => r.uri));

function buildHostHtml(resourceSlug: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Simulated MCP Apps Host</title>
  <style>
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #050814; overflow: hidden; }
    #mcp-app-frame { display: block; width: 100%; height: 100%; border: 0; }
  </style>
</head>
<body>
  <iframe id="mcp-app-frame" src="/ui/${resourceSlug}" title="MCP App Frame"></iframe>
  <script>
    window.__mcpInitialized = false;
    window.__mcpToolCalls = [];
    const frame = document.getElementById("mcp-app-frame");
    window.addEventListener("message", async (event) => {
      if (event.source !== frame.contentWindow) return;
      const msg = event.data;
      if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") return;

      if (msg.method === "ui/initialize") {
        window.__mcpInitialized = true;
        frame.contentWindow.postMessage({
          jsonrpc: "2.0",
          id: msg.id,
          result: {
            protocolVersion: "2026-01-26",
            hostInfo: { name: "simulated-mcp-host", version: "1.0.0" },
            hostCapabilities: { openLinks: {}, serverTools: {} },
            hostContext: { theme: "dark" }
          }
        }, "*");
        return;
      }

      if (msg.method === "tools/call" && msg.params) {
        window.__mcpToolCalls.push(msg.params);
        try {
          const resp = await fetch("/api/tool", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(msg.params)
          });
          const result = await resp.json();
          frame.contentWindow.postMessage({
            jsonrpc: "2.0",
            id: msg.id,
            result
          }, "*");
        } catch (err) {
          frame.contentWindow.postMessage({
            jsonrpc: "2.0",
            id: msg.id,
            error: { code: -32000, message: String(err) }
          }, "*");
        }
      }
    });
  </script>
</body>
</html>`;
}

export async function startSimulatedMcpHost(): Promise<SimulatedMcpHost> {
  const mcpServer = createAcademyMcpServer();
  const mcpClient = new Client({ name: "playwright-mcp-host", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([mcpServer.connect(serverTransport), mcpClient.connect(clientTransport)]);

  const httpServer: Server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");

    if (url.pathname === "/host") {
      const slug = url.searchParams.get("app") ?? "journey";
      const uri = `ui://academy/${slug}`;
      if (!VALID_URIS.has(uri)) {
        res.writeHead(404);
        res.end("Unknown MCP UI resource");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(buildHostHtml(slug));
      return;
    }

    if (url.pathname.startsWith("/ui/")) {
      const slug = url.pathname.slice("/ui/".length);
      const uri = `ui://academy/${slug}` as AcademyResourceURI;
      if (!VALID_URIS.has(uri)) {
        res.writeHead(404);
        res.end("Unknown UI bundle");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(loadMcpUiHtml(uri));
      return;
    }

    if (url.pathname === "/api/tool" && req.method === "POST") {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
        name: string;
        arguments?: Record<string, unknown>;
      };
      const result = await mcpClient.callTool({
        name: body.name,
        arguments: body.arguments ?? {}
      });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result));
      return;
    }

    res.writeHead(404);
    res.end("Not found");
  });

  await new Promise<void>((resolve) => {
    httpServer.listen(0, "127.0.0.1", () => resolve());
  });

  const addr = httpServer.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: async () => {
      await new Promise<void>((resolve, reject) =>
        httpServer.close((err) => (err ? reject(err) : resolve()))
      );
      await Promise.all([mcpClient.close(), mcpServer.close()]);
    }
  };
}
