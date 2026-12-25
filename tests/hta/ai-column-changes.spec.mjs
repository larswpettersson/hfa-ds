import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";
import { mockClaude } from "../lib/claude.mjs";
import { openPanel } from "../lib/ai-panel.mjs";

// Requirements: HTA-AI-COL-1 to 9 in docs/design-hta.md (design principles 1.7): the AI can change the TTA columns, the
// user is told so, and nothing changes until the proposal is applied.
const T = tool("hta");
const fence = (obj) => "Proposal:\n\n```json\n" + JSON.stringify(obj, null, 2) + "\n```";
const state = (page) => page.evaluate(() => HTAEditor.getState());
const headers = (page) => page.locator("#ttaTable thead th").evaluateAll((ths) => ths.map((th) => th.textContent.trim()).filter(Boolean));

const FILE = {
  version: 2,
  meta: {
    theme: "light",
    columns: [
      { id: "taskStep", label: "Task Step", order: 0 },
      { id: "controller", label: "Controller", type: "text", order: 1, description: "Who carries out the task." },
      { id: "hazards", label: "Related Hazards", type: "list", order: 2, description: "Hazard ids, e.g. H1." },
      { id: "severity", label: "Severity", type: "select", options: ["Low", "High"], order: 3, description: "How severe." },
    ],
  },
  root: { id: "1", title: "Land", children: [{ id: "1.1", title: "Tune ILS", children: [] }, { id: "1.2", title: "Align with runway", children: [] }] },
  ttaRecords: [
    { id: "r1", taskId: "1.1", controller: "PM", hazards: ["H1", "H2"], severity: "Low" },
    { id: "r2", taskId: "1.2", controller: "PF", hazards: ["H1"], severity: "High" },
  ],
};

test.describe("HTA: the AI changes the TTA columns", () => {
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
  const applyReply = async (page, obj) => {
    await mockClaude(page, fence(obj));
    await openPanel(page);
    await ask(page, "Columns");
    await page.click(".ai-card .ai-apply");
  };

  test("HTA-AI-COL-1: the prompt says the columns can be changed and shows how, with an example that applies", async ({ page }) => {
    const bodies = await mockClaude(page, "Fine.");
    await openPanel(page);
    await ask(page, "Hi");
    const sys = bodies[0].system;
    expect(sys).toContain("you can also change the columns themselves");
    expect(sys).toContain('"columns" changes the TTA columns');
    expect(sys).not.toContain("cannot be changed by a patch");
    const ex = [...sys.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1])).find((o) => o.columns);
    expect(ex).toBeTruthy();
    const ok = await page.evaluate((p) => { try { HTAAssist.applyPatch(HTAEditor.getState(), p); return "ok"; } catch (e) { return e.message; } }, ex);
    expect(ok).toBe("ok");
  });

  test("HTA-AI-COL-2: the user is told: the welcome, the quick action, the help dialog and the column picker", async ({ page }) => {
    await openPanel(page);
    await expect(page.locator(".ai-log")).toContainText("The AI can also change the TTA columns");
    await expect(page.locator(".ai-quick button", { hasText: "Suggest columns" })).toBeVisible();
    await page.keyboard.press("?");
    await expect(page.locator("#help-dialog")).toContainText("The AI can change the columns too");
    await page.keyboard.press("Escape");
    await page.click('[data-action="toggleColumnPicker"]');
    await expect(page.locator("#columnPickerHint")).toContainText("The AI panel can also change the columns");
  });

  test("HTA-AI-COL-3: rename, describe and move a column; Revert brings the columns back", async ({ page }) => {
    await applyReply(page, { patch: true, columns: [{ id: "severity", label: "Worst outcome", description: "The worst credible outcome.", position: 0 }] });
    await expect(page.locator(".ai-status")).toContainText("1 column changed");
    expect(await headers(page)).toEqual(["Task Step", "Worst outcome", "Controller", "Related Hazards"]);
    const col = (await state(page)).meta.columns.find((c) => c.id === "severity");
    expect(col).toMatchObject({ label: "Worst outcome", description: "The worst credible outcome." });
    expect((await state(page)).ttaRecords.find((r) => r.id === "r2").severity).toBe("High"); // the values follow the column
    await page.click(".ai-card button:has-text('Revert')");
    expect(await headers(page)).toEqual(["Task Step", "Controller", "Related Hazards", "Severity"]);
  });

  test("HTA-AI-COL-4: add a column and fill it in with the same patch", async ({ page }) => {
    await applyReply(page, { patch: true, columns: [{ id: "feedback", label: "Feedback", description: "What tells the controller the result.", position: 1 }],
      ttaRecords: [{ id: "r1", feedback: "Glide slope indicator" }] });
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    expect(await headers(page)).toEqual(["Task Step", "Controller", "Feedback", "Related Hazards", "Severity"]);
    const s = await state(page);
    expect(s.ttaRecords.find((r) => r.id === "r1").feedback).toBe("Glide slope indicator");
    expect(s.ttaRecords.find((r) => r.id === "r2").feedback).toBe("");
  });

  test("HTA-AI-COL-5: remove a column and its values; also when it is named in \"remove\"", async ({ page }) => {
    await applyReply(page, { patch: true, columns: [{ id: "hazards", remove: true }], remove: ["severity"] });
    await expect(page.locator(".ai-status")).toContainText("2 columns changed");
    expect(await headers(page)).toEqual(["Task Step", "Controller"]);
    const s = await state(page);
    expect(s.ttaRecords.some((r) => "hazards" in r || "severity" in r)).toBe(false);
  });

  test("HTA-AI-COL-6: a type change converts the values; a value outside the new options is cleared", async ({ page }) => {
    await applyReply(page, { patch: true, columns: [{ id: "hazards", type: "text" }, { id: "controller", type: "select", options: ["PF", "PNF"] }] });
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    const s = await state(page);
    expect(s.ttaRecords.find((r) => r.id === "r1")).toMatchObject({ hazards: "H1, H2", controller: "" }); // "PM" is not an option
    expect(s.ttaRecords.find((r) => r.id === "r2")).toMatchObject({ controller: "PF" });
    expect(s.meta.columns.find((c) => c.id === "controller")).toMatchObject({ type: "select", options: ["PF", "PNF"] });
  });

  test("HTA-AI-COL-7: hide a column; the context says which columns are hidden", async ({ page }) => {
    await applyReply(page, { patch: true, columns: [{ id: "hazards", visible: false }] });
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    expect(await headers(page)).toEqual(["Task Step", "Controller", "Severity"]);
    const ctx = await page.evaluate(() => HTAAssist && HTAEditor.getState().meta.columns.find((c) => c.id === "hazards"));
    expect(ctx.visible).toBe(false);
    const bodies = await mockClaude(page, "Fine.");
    await ask(page, "Again", 3);
    expect(bodies.at(-1).system).toContain('- "hazards" (Related Hazards; list of strings; hidden)');
  });

  test("HTA-AI-COL-8: Task Step cannot be changed or removed, and a select column needs options", async ({ page }) => {
    const before = await state(page);
    await applyReply(page, { patch: true, columns: [{ id: "taskStep", label: "Step" }] });
    await expect(page.locator(".ai-status")).toContainText("Task Step, the link to the task, cannot be changed or removed");
    expect((await state(page)).meta.columns).toEqual(before.meta.columns);
    const r = await page.evaluate(() => { try { HTAAssist.applyPatch(HTAEditor.getState(), { patch: true, columns: [{ id: "controller", type: "select" }] }); return "ok"; } catch (e) { return e.message; } });
    expect(r).toContain('a "select" column needs "options"');
  });

  test("HTA-AI-COL-9: only a patch that changes the columns saves them for analyses without columns", async ({ page }) => {
    const cached = () => page.evaluate(() => JSON.parse(localStorage.getItem("hta-tta-columns") || "null"));
    await applyReply(page, { patch: true, ttaRecords: [{ id: "r1", controller: "PF" }] });
    await expect(page.locator(".ai-status")).toContainText("Patch applied");
    expect(await cached()).toBeNull();
    await page.evaluate(() => HTAEditor.loadState({ version: 2, meta: { theme: "light" }, root: { id: "1", title: "Make tea", children: [] } }));
    expect((await state(page)).meta.columns.map((c) => c.id)).not.toContain("controller");
    await page.evaluate((f) => HTAEditor.loadState(f), FILE);
    await mockClaude(page, fence({ patch: true, columns: [{ id: "controller", label: "Who" }] }));
    await ask(page, "Rename", 3);
    await page.locator(".ai-card .ai-apply").last().click();
    await expect.poll(async () => (await cached())?.find((c) => c.id === "controller")?.label).toBe("Who");
  });
});
