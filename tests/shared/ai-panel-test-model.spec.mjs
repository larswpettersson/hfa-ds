import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";

// "Test model" in Settings… sends a short question to the chosen model, so a model whose server is down is found before
// the first analysis (the model list alone only shows that the key and address work). HTTP errors are shown as a short
// sentence plus the provider's message as plain text: an HTML error page from a gateway is reduced to its title.
const TOOLS = [
  { id: "hta", ready: ".task" },
  { id: "bowtie", ready: ".card" },
  { id: "stpa-workbench", ready: "#diagram g.node" },
  { id: "feta", ready: ".node" },
];
const ENDPOINT = "https://litellm.example.test/v1";
const MODEL = "gemma-4-31B-it";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, OPTIONS" };
// What LiteLLM returned when the vLLM backend behind a model group was down (OpenShift "Application is not available").
const DOWN = JSON.stringify({ error: { code: "503", type: "None", param: "None", message: "litellm.ServiceUnavailableError: "
  + "Hosted_vllmException - <html><head><title>Application is not available</title><style>body{color:red}</style></head>"
  + "<body><h1>Application is not available</h1><p>The application is currently not serving requests at this endpoint.</p>"
  + `</body></html>. Received Model Group=${MODEL}\nAvailable Model Group Fallbacks=None` } });

for (const c of TOOLS) {
  const T = tool(c.id);
  test.describe(`${c.id}: Test model and readable errors`, () => {
    let errors, chat;
    test.beforeEach(async ({ page }) => {
      test.skip(!toolExists(T), `${T.file} not found in the workspace`);
      chat = { status: 503, body: DOWN, asked: [] };
      await page.route(`${ENDPOINT}/models`, (route) => route.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" },
        body: JSON.stringify({ data: [{ id: MODEL }, { id: "gpt-oss-120b" }] }) }));
      await page.route(`${ENDPOINT}/chat/completions`, (route) => {
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
        chat.asked.push(route.request().postDataJSON());
        return route.fulfill({ status: chat.status, headers: { ...CORS, "content-type": "application/json" }, body: chat.body });
      });
      ({ errors } = await openTool(page, T));
      await page.waitForSelector(c.ready);
      await page.evaluate(([endpoint, model]) => localStorage.setItem("hfa-ai:providers",
        JSON.stringify({ provider: "local", local_endpoint: endpoint, local_model: model, local_key: "sk-test" })), [ENDPOINT, MODEL]);
      await page.reload();
      await page.waitForSelector(c.ready);
    });
    // The browser logs the failed request itself; anything else is an error.
    test.afterEach(() => expect(errors.filter((e) => !/status of 503/.test(e))).toEqual([]));

    const openSettings = (page) => page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "Settings…").click());

    test("Test model sends a short question and says when the model does not answer", async ({ page }) => {
      await openSettings(page);
      const dialog = page.locator("dialog.ai-settings");
      await dialog.getByRole("button", { name: "Test model" }).click();
      const state = dialog.locator(".ai-test");
      await expect(state).toHaveClass(/bad/);
      await expect(state).toContainText(`The model ${MODEL} is not answering (HTTP 503). Choose another model or try later.`);
      await expect(state).toContainText("Application is not available");
      await expect(state).not.toContainText("<");
      await expect(state).not.toContainText("color:red");
      expect(chat.asked).toHaveLength(1);
      expect(chat.asked[0]).toMatchObject({ model: MODEL, max_tokens: 16 });

      chat.status = 200;
      chat.body = JSON.stringify({ choices: [{ message: { content: "OK" } }] });
      await dialog.getByRole("button", { name: "Test model" }).click();
      await expect(state).toHaveClass(/ok/);
      await expect(state).toContainText(`${MODEL} answers (`);
    });

    test("an error in the chat is plain text with the model named", async ({ page }) => {
      await page.evaluate(() => {
        const ta = document.querySelector(".ai-panel textarea");
        ta.value = "Is the analysis complete?";
        ta.closest("form").requestSubmit();
      });
      const err = page.locator(".ai-panel .ai-msg.error");
      await expect(err).toContainText(`The model ${MODEL} is not answering (HTTP 503)`);
      await expect(err).not.toContainText("<html");
      await expect(err).not.toContainText("<title");
    });
  });
}
