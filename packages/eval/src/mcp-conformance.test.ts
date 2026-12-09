import { describe, expect, it } from "vitest";
import { ACADEMY_UI_RESOURCES, loadMcpUiHtml } from "@academy/mcp-ui";
import { createAcademyMcpServer } from "@academy/mcp-server";

describe("MCP Apps UI & Server Conformance Suite (#23, #24)", () => {
  it("packages all 4 ui:// HTML bundles as self-contained HTML", () => {
    expect(ACADEMY_UI_RESOURCES).toHaveLength(4);
    for (const res of ACADEMY_UI_RESOURCES) {
      const html = loadMcpUiHtml(res.uri);
      expect(html.toLowerCase()).toContain("<!doctype html>");
      expect(html).toContain("<div id=\"root\"></div>");
    }
  });

  it("instantiates the versioned Academy MCP server cleanly", () => {
    const server = createAcademyMcpServer();
    expect(server).toBeDefined();
  });
});
