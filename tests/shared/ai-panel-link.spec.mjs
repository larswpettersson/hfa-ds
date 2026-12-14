import { pathToFileURL } from "node:url";
import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";

// URL and key in the link: Tool.html?url=https://…/v1&nyckel=… (or +nyckel=…, or #…) sets up the local provider (LiteLLM).
// The values are saved like Settings…, removed from the address bar at once, and a new URL must be approved in a dialog.
const TOOLS = [
  { id: "hta", ready: ".task" },
  { id: "bowtie", ready: ".card" },
  { id: "stpa-workbench", ready: "#diagram g.node" },
  { id: "feta", ready: ".node" },
];
const ENDPOINT = "https://litellm.example.test/v1";

for (const c of TOOLS) {
  const T = tool(c.id);
  test.describe(`${c.id}: URL and key in the link`, () => {
    let errors;
    const providers = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("hfa-ai:providers") || "null"));
    /** Open the tool with a fresh localStorage and the given address suffix (#… or ?…). */
    const openWith = async (page, suffix) => {
      await page.evaluate(() => localStorage.clear());
      await page.goto("about:blank");
      await page.goto(pathToFileURL(T.path).href + suffix);
      await page.waitForSelector(c.ready);
    };
    test.beforeEach(async ({ page }) => {
      test.skip(!toolExists(T), `${T.file} not found in the workspace`);
      await page.route(`${ENDPOINT}/models`, (route) => route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*",
        "content-type": "application/json" }, body: JSON.stringify({ data: [{ id: "gemma-4-31B-it" }] }) }));
      ({ errors } = await openTool(page, T));
    });
    test.afterEach(() => expect(errors).toEqual([]));

    test("#url=…&nyckel=… saves the local provider after approval and leaves the address bar", async ({ page }) => {
      const dialogs = [];
      page.on("dialog", (d) => { dialogs.push(d.message()); d.accept(); });
      await openWith(page, `#url=${encodeURIComponent(ENDPOINT)}&nyckel=sk-test-1`);
      expect(dialogs).toHaveLength(1);
      expect(dialogs[0]).toContain("https://litellm.example.test/v1");
      expect(await providers(page)).toMatchObject({ provider: "local", local_endpoint: ENDPOINT, local_key: "sk-test-1" });
      expect(await page.evaluate(() => location.hash + location.search)).toBe("");
      await expect(page.locator(".ai-head .ai-pill")).toHaveText("Local");
      await expect(page.locator(".ai-panel .ai-status")).toContainText("URL and key from the link saved");
      await expect(page.locator(".ai-panel textarea")).toBeEnabled();
    });

    test("a URL that is not approved saves nothing", async ({ page }) => {
      page.on("dialog", (d) => d.dismiss());
      await openWith(page, `?url=${encodeURIComponent(ENDPOINT)}&nyckel=sk-test-2`);
      expect((await providers(page))?.local_key).toBeFalsy();
      expect(await page.evaluate(() => location.search)).toBe("");
      await expect(page.locator(".ai-panel .ai-status")).toContainText("were not saved");
    });

    test("?url=…+nyckel=… works too", async ({ page }) => {
      page.on("dialog", (d) => d.accept());
      await openWith(page, `?url=${ENDPOINT}+nyckel=sk-test-3`);
      expect(await providers(page)).toMatchObject({ provider: "local", local_endpoint: ENDPOINT, local_key: "sk-test-3" });
      expect(await page.evaluate(() => location.search)).toBe("");
    });
  });
}
