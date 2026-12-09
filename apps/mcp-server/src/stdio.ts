import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createAcademyMcpServer } from "./server.js";

async function main() {
  const server = createAcademyMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(JSON.stringify({ event: "mcp_stdio_started", service: "cosmic-galaxy-academy-mcp" }));
}

main().catch((err) => {
  console.error(JSON.stringify({ event: "mcp_stdio_fatal", error: String(err) }));
  process.exit(1);
});
