import { describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { ACADEMY_UI_RESOURCES, loadMcpUiHtml } from "@academy/mcp-ui";
import { authorizeMcpHttpRequest, createAcademyMcpServer } from "@academy/mcp-server";
import type { IncomingMessage } from "node:http";

describe("MCP Apps UI & Server Conformance Suite (#23, #24)", () => {
  it("packages all 4 ui:// HTML bundles as self-contained HTML", () => {
    expect(ACADEMY_UI_RESOURCES).toHaveLength(4);
    for (const res of ACADEMY_UI_RESOURCES) {
      const html = loadMcpUiHtml(res.uri);
      expect(html.toLowerCase()).toContain("<!doctype html>");
      expect(html).toContain("<div id=\"root\"></div>");
      expect(html).not.toContain("<link rel=\"modulepreload\"");
      expect(html).not.toMatch(/from\s*["']\.\.?\//);
    }
  });

  it("exercises versioned MCP tools, intent boundaries, and resources end-to-end", async () => {
    const server = createAcademyMcpServer();
    const client = new Client({ name: "conformance-client", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

    try {
      const journeys = await client.callTool({
        name: "academy_list_journeys",
        arguments: { includeStaged: true }
      });
      expect(journeys.isError).toBeFalsy();
      expect((journeys.structuredContent as { modules: unknown[] }).modules).toHaveLength(6);

      const deniedStart = await client.callTool({
        name: "academy_start_activity",
        arguments: { moduleSlug: "galaxy-drawing-studio", mode: "guided", confirmIntent: false }
      });
      expect(deniedStart.isError).toBe(true);

      const allowedStart = await client.callTool({
        name: "academy_start_activity",
        arguments: { moduleSlug: "galaxy-drawing-studio", mode: "guided", confirmIntent: true }
      });
      expect(allowedStart.isError).toBeFalsy();
      expect((allowedStart._meta as { ui?: { resourceUri?: string } })?.ui?.resourceUri).toBe(
        "ui://academy/galaxy-studio"
      );

      const checkRes = await client.callTool({
        name: "academy_submit_check",
        arguments: {
          checkId: "chk-morphology-1",
          selectedOptionId: "opt-barred-spiral",
          confirmIntent: true
        }
      });
      expect(checkRes.isError).toBeFalsy();
      expect((checkRes.structuredContent as { isEvidenceSupported: boolean }).isEvidenceSupported).toBe(true);

      const bridge = await client.callTool({
        name: "academy_get_challenge_bridge",
        arguments: { missionId: "mission-001" }
      });
      expect(bridge.isError).toBeFalsy();
      expect((bridge.structuredContent as { webObservationPath: string }).webObservationPath).toBe(
        "/observe/ngc-1300"
      );

      const curriculumRes = await client.readResource({ uri: "academy://curriculum/v1/journey" });
      expect(curriculumRes.contents[0]?.mimeType).toBe("application/json");
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });

  it("enforces fail-closed Bearer auth on remote HTTP MCP requests (#29)", () => {
    const mkReq = (headers: Record<string, string>, remoteAddress = "203.0.113.10"): IncomingMessage =>
      ({ headers, socket: { remoteAddress } }) as unknown as IncomingMessage;

    expect(authorizeMcpHttpRequest(mkReq({}), { authToken: "" }).authorized).toBe(false);
    expect(authorizeMcpHttpRequest(mkReq({}), { authToken: "secret-token" }).status).toBe(401);
    expect(
      authorizeMcpHttpRequest(mkReq({ authorization: "Bearer wrong-token" }), { authToken: "secret-token" })
        .authorized
    ).toBe(false);
    expect(
      authorizeMcpHttpRequest(mkReq({ authorization: "Bearer secret-token" }), { authToken: "secret-token" })
        .authorized
    ).toBe(true);
    expect(
      authorizeMcpHttpRequest(mkReq({}, "127.0.0.1"), {
        authToken: "",
        allowUnauthenticatedLocal: true
      }).authorized
    ).toBe(true);
  });
});
