import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { MCP_CONTRACT_VERSION } from "@academy/contracts";
import { createAcademyMcpServer } from "./server.js";

const PORT = Number(process.env.PORT ?? 3001);

const httpServer = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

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
    const server = createAcademyMcpServer();
    const transport = new StreamableHTTPServerTransport({});
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res);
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
