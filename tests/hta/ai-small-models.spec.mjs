import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";
import { mockClaude } from "../lib/claude.mjs";
import { openPanel } from "../lib/ai-panel.mjs";

// Requirements: HTA-AI-JSON-1 to 6 in docs/design-hta.md. Small local models (e.g. Gemma) often get the TTA JSON wrong:
// the prompt gives them complete, valid examples built from the analysis, and the panel reads common mistakes leniently.
const T = tool("hta");
const rows = (page) => page.evaluate(() => HTAEditor.getState().ttaRecords);

const FILE = {
  version: 2,
  meta: {
    theme: "light",
    columns: [
      { id: "taskStep", label: "Task Step", order: 0 },
      { id: "controller", label: "Controller", type: "text", order: 1, description: "Who carries out the task." },
      { id: "hazards", label: "Related Hazards", type: "list", order: 2, description: "Hazard ids, e.g. H1." },
      { id: "severity", label: "Severity", type: "select", options: ["Low", "High"], order: 3, description: "How severe the worst outcome is." },
    ],
  },
  root: { id: "1", title: "Land", children: [{ id: "1.1", title: "Tune ILS", children: [] }, { id: "1.2", title: "Align with runway", children: [] }] },
  ttaRecords: [
    { id: "r1", taskId: "1.1", controller: "", hazards: [], severity: "" },
    { id: "r2", taskId: "1.2", controller: "PF", hazards: ["H1"], severity: "High" },
  ],
};

/** The ```json blocks in a text. */
const jsonBlocks = (text) => [...text.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => m[1]);

test.describe("HTA: TTA JSON from small models", () => {
  let errors;
  test.beforeEach(async ({ page }) => {
    test.skip(!toolExists(T), `${T.file} not found in the workspace`);
    ({ errors } = await openTool(page, T));
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("hfa-ai:providers", JSON.stringify({ provider: "claude", claude_key: "test-key" })); });
    await page.reload();
    await page.waitForSelector(".task");
    await page.evaluate((f) => HTAEditor.loadState(f), FILE);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  const ask = async (page, q, n = 2) => {
    await page.fill(".ai-chat textarea", q);
    await page.click(".ai-chat button[type=submit]");
    await expect(page.locator(".ai-msg.assistant")).toHaveCount(n);
  };
  const applyReply = async (page, reply) => {
    await mockClaude(page, reply);
    await openPanel(page);
    await ask(page, "Fill in");
    await page.click(".ai-card .ai-apply");
  };

  for (const [name, load] of [["custom columns", (page) => page.evaluate((f) => HTAEditor.loadState(f), FILE)],
    ["the default HEI columns", (page) => page.evaluate(() => HTAEditor.loadState({ version: 2, meta: { theme: "light" }, root: { id: "1", title: "Make tea", children: [{ id: "1.1", title: "Boil water", children: [] }] } }))]]) {
    test(`HTA-AI-JSON-1: every JSON example in the prompt is complete, valid and applies to the analysis (${name})`, async ({ page }) => {
      await load(page);
      const bodies = await mockClaude(page, "Fine.");
      await openPanel(page);
      await ask(page, "Fill in");
      const sys = bodies[0].system;
      const rules = sys.slice(sys.indexOf("HOW TO PROPOSE A CHANGE"), sys.indexOf("Current HTA and TTA (JSON):"));
      const blocks = jsonBlocks(rules);
      expect(blocks.length).toBeGreaterThanOrEqual(3);
      for (const b of blocks) {
        expect(b).not.toMatch(/…|\.\.\./); // no placeholders a model could copy
        const ex = JSON.parse(b); // valid JSON, as it is
        expect(ex.patch).toBe(true);
        const ok = await page.evaluate((p) => { try { HTAAssist.applyPatch(HTAEditor.getState(), p); return "ok"; } catch (e) { return e.message; } }, ex);
        expect(ok, b).toBe("ok");
      }
      expect(rules).toContain("not the labels");
      expect(rules).toContain("No comments, no trailing commas");
    });
  }

  test("HTA-AI-JSON-2: a block with comments, trailing commas, typographic quotes and \"```JSON\" still applies", async ({ page }) => {
    await applyReply(page, [
      "Here is the change:",
      "",
      "  ```JSON",
      "{",
      "  // fill the empty row",
      '  "patch": true,',
      '  "ttaRecords": [',
      '    { "id": "r1", "controller": “PM”, "hazards": ["H1", "H2",], },',
      "  ],",
      "}",
      "  ```",
    ].join("\n"));
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    expect((await rows(page)).find((r) => r.id === "r1")).toMatchObject({ controller: "PM", hazards: ["H1", "H2"] });
  });

  test("HTA-AI-JSON-3: a column's label as key and a select value in other letter case are read as meant", async ({ page }) => {
    await applyReply(page, "```json\n" + JSON.stringify({ patch: true, ttaRecords: [{ id: "r1", Controller: "PM", "Related Hazards": "H3", severity: "low" }] }) + "\n```");
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    expect((await rows(page)).find((r) => r.id === "r1")).toMatchObject({ controller: "PM", hazards: ["H3"], severity: "Low" });
  });

  test("HTA-AI-JSON-4: an unknown row id with a task that has one row changes that row and adds none", async ({ page }) => {
    const n = (await rows(page)).length;
    await applyReply(page, "```json\n" + JSON.stringify({ patch: true, ttaRecords: [{ id: "row-1", taskId: "1.1", controller: "PM" }] }) + "\n```");
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    const r = await rows(page);
    expect(r).toHaveLength(n);
    expect(r.find((x) => x.id === "r1")).toMatchObject({ controller: "PM" });
  });

  test("HTA-AI-JSON-5: an unknown row id without a task is refused with a message that says what to do", async ({ page }) => {
    const before = await rows(page);
    await applyReply(page, "```json\n" + JSON.stringify({ patch: true, ttaRecords: [{ id: "row-9", controller: "PM" }] }) + "\n```");
    await expect(page.locator(".ai-status")).toContainText('does not exist. Use a row id from the context, or give "taskId"');
    expect(await rows(page)).toEqual(before);
  });

  test("HTA-AI-JSON-6: the repair leaves strings alone, and a field that is not a column is still refused", async ({ page }) => {
    const parsed = await page.evaluate(() => HFAAssist.parseLooseJson('{"a": "http://x, y] // not a comment", "b": [1, 2,],}'));
    expect(parsed).toEqual({ a: "http://x, y] // not a comment", b: [1, 2] });
    // Typographic quotes inside a string are text, also when the block needs repair.
    const quoted = await page.evaluate(() => HFAAssist.parseLooseJson('{"a": "säg ”hej” och “då”", “b”: “PM”,}'));
    expect(quoted).toEqual({ a: "säg ”hej” och “då”", b: "PM" });
    // A string that starts with a straight quote and ends with a typographic one is still read.
    expect(await page.evaluate(() => HFAAssist.parseLooseJson('{"a": "PM”,}'))).toEqual({ a: "PM" });
    const before = await rows(page);
    await applyReply(page, "```json\n" + JSON.stringify({ patch: true, ttaRecords: [{ id: "r1", recovery: "x" }] }) + "\n```");
    await expect(page.locator(".ai-status")).toContainText('"recovery" that is not a column of this analysis. The fields are "controller", "hazards", "severity"');
    expect(await rows(page)).toEqual(before);
  });
});
