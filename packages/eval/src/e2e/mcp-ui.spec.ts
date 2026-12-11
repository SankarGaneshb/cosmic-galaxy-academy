import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { startSimulatedMcpHost, type SimulatedMcpHost } from "./mcp-host-fixture.js";

const VIEWPORTS = [
  { name: "desktop-wide", width: 1920, height: 1080 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "tablet", width: 1024, height: 768 },
  { name: "mobile", width: 390, height: 844 },
  { name: "short", width: 1366, height: 600 }
] as const;

const APPS = [
  { slug: "journey", heading: "Perandam – Cosmic Galaxy Academy" },
  { slug: "galaxy-studio", heading: "Galaxy Drawing Studio" },
  { slug: "observation-explorer", heading: "Hubble ACS/WFC Mosaic" },
  { slug: "knowledge-check", heading: "NGC 1300" }
] as const;

let host: SimulatedMcpHost;

test.beforeAll(async () => {
  host = await startSimulatedMcpHost();
});

test.afterAll(async () => {
  await host.close();
});

for (const app of APPS) {
  for (const vp of VIEWPORTS) {
    test(`${app.slug} renders cleanly without overflow or critical a11y issues at ${vp.name} (${vp.width}x${vp.height})`, async ({
      page
    }, testInfo) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${host.baseUrl}/host?app=${app.slug}`);

      const frame = page.frameLocator("#mcp-app-frame");
      await expect(frame.locator("main")).toBeVisible();
      await expect(frame.locator("body")).toContainText(app.heading);

      // Verify MCP host bridge initialized
      await page.waitForFunction(() => (window as unknown as { __mcpInitialized?: boolean }).__mcpInitialized === true);

      // Verify no horizontal overflow inside the embedded MCP app
      const overflow = await frame.locator("html").evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

      // Run axe-core accessibility check on the page including the embedded MCP app iframe
      const results = await new AxeBuilder({ page }).analyze();
      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );
      expect(seriousOrCritical, `A11y violations in ${app.slug} @ ${vp.name}`).toEqual([]);

      // Capture screenshot artifact for visual review/regression
      const shot = await page.screenshot({ fullPage: false });
      await testInfo.attach(`${app.slug}-${vp.name}`, {
        body: shot,
        contentType: "image/png"
      });
    });
  }
}

test("Knowledge Check MCP app submits actual selected option and uncertainty note (#28)", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${host.baseUrl}/host?app=knowledge-check`);
  const frame = page.frameLocator("#mcp-app-frame");

  await page.waitForFunction(() => (window as unknown as { __mcpInitialized?: boolean }).__mcpInitialized === true);

  // Select the SECOND option (Elliptical galaxy), not the first
  await frame.getByLabel("Elliptical galaxy").check();
  await frame.getByPlaceholder("What makes you confident or unsure?").fill("Unsure about central bar");
  await frame.getByRole("button", { name: "Check Evidence" }).click();

  await page.waitForFunction(
    () => ((window as unknown as { __mcpToolCalls?: unknown[] }).__mcpToolCalls?.length ?? 0) > 0
  );
  const calls = await page.evaluate(
    () => (window as unknown as { __mcpToolCalls: Array<{ name: string; arguments: Record<string, unknown> }> }).__mcpToolCalls
  );
  expect(calls[0]?.name).toBe("academy_submit_check");
  expect(calls[0]?.arguments.selectedOptionId).toBe("opt-elliptical");
  expect(calls[0]?.arguments.uncertaintyNote).toBe("Unsure about central bar");
});

test("Galaxy Drawing Studio follows stars -> centre -> arms sequence and two-triangle star symbol (#32)", async ({
  page
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${host.baseUrl}/host?app=galaxy-studio`);
  const frame = page.frameLocator("#mcp-app-frame");

  const steps = frame.locator("ol li");
  await expect(steps.nth(0)).toContainText("Start with stars");
  await expect(steps.nth(1)).toContainText("Create the bright centre");
  await expect(steps.nth(2)).toContainText("Draw spiral arms");

  await frame.getByRole("button", { name: "Add Star (Keyboard)" }).click();
  // One star = two overlapping triangle <polygon> elements
  await expect(frame.locator("svg g polygon")).toHaveCount(2);
});
