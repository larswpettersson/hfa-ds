import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";
import { mockClaude } from "../lib/claude.mjs";

// FETA's AI panel and middle column: docs/design-feta.md, FETA-AI and FETA-VIEW.
const T = tool("feta");
const PROVIDERS = { provider: "claude", claude_key: "test-key" };
const state = (page) => page.evaluate(() => FetaEditor.getState());

test.describe("FETA: AI panel and views", () => {
  let errors;
  test.beforeEach(async ({ page }) => {
    test.skip(!toolExists(T), `${T.file} not found in the workspace`);
    ({ errors } = await openTool(page, T));
    await page.evaluate((p) => { localStorage.clear(); localStorage.setItem("hfa-ai:providers", JSON.stringify(p)); }, PROVIDERS);
    await page.reload();
    await page.waitForSelector(".node");
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("FETA-AI-1: the panel is FETA analysis, and the analysis, its results and the selection go with the question", async ({ page }) => {
    await expect(page.locator(".ai-panel")).toContainText("FETA analysis");
    await page.locator('.node[data-key="t.2"]').click();
    await expect(page.locator(".ai-scope")).toContainText("G1 Barrier X fails");
    const bodies = await mockClaude(page, "OK");
    await page.locator(".ai-chat textarea").fill("Check the barrier");
    await page.keyboard.press("Enter");
    await expect(page.locator(".ai-msg.assistant:not(.welcome)")).toContainText("OK");
    const sent = JSON.stringify(bodies[0]);
    expect(sent).toContain("minimalCutSets");
    expect(sent).toContain("Barrier X fails");
    expect(sent).toContain("I selected G1 Barrier X fails");
    expect(sent).toContain("Only causes and consequences are end points"); // the structure for analyses built from scratch (decision 12)
  });

  test("FETA-AI-2: a patch from the answer is applied as one step, and Ctrl+Z undoes it", async ({ page }) => {
    const patch = { patch: true, events: { E9: { kind: "basic", label: "Pump stops", p: 0.02 } }, add: [{ to: "G1", input: { ref: "E9" } }], remove: ["E4"] };
    await mockClaude(page, "Proposal:\n\n```json\n" + JSON.stringify(patch) + "\n```");
    await page.locator(".ai-chat textarea").fill("Propose a change");
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Apply to diagram" }).click();
    let s = await state(page);
    expect(s.events.E9.label).toBe("Pump stops");
    expect(s.events.E4).toBeUndefined();
    expect(s.top.inputs[2].inputs.map((n) => n.ref)).toContain("E9");
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("ControlOrMeta+z");
    s = await state(page);
    expect(s.events.E4).toBeDefined();
    expect(s.events.E9).toBeUndefined();
  });

  test("FETA-AI-3: a patch that breaks the model is not applied", async ({ page }) => {
    const before = await state(page);
    await mockClaude(page, "```json\n" + JSON.stringify({ patch: true, add: [{ to: "G1", input: { ref: "E99" } }] }) + "\n```");
    await page.locator(".ai-chat textarea").fill("Break it");
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Apply to diagram" }).click();
    expect(await state(page)).toEqual(before);
  });

  test("FETA-VIEW-1: Events and Results are in a middle column between the diagram and the AI panel, and close with ▾; the choice is remembered", async ({ page }) => {
    const x = async (sel) => (await page.locator(sel).boundingBox()).x;
    expect(await x(".diagram-panel")).toBeLessThan(await x('.view[data-view="events"]'));
    expect(await x('.view[data-view="results"]')).toBeLessThan(await x(".ai-panel"));
    const toggle = page.locator('.view[data-view="results"] .view-toggle');
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#results")).toBeHidden();
    await page.reload();
    await page.waitForSelector(".node");
    await expect(page.locator("#results")).toBeHidden();
    await page.locator('.view[data-view="results"] .view-toggle').click();
    await expect(page.locator("#results")).toBeVisible();
  });

  test("FETA-VIEW-2: Results fills the middle column and scrolls inside it; nothing overlaps", async ({ page }) => {
    await page.evaluate(() => {
      const events = {}, inputs = [];
      for (let i = 1; i <= 40; i++) {
        events["E" + (2 * i - 1)] = { kind: "basic", label: "Cause " + i, p: 0.01 };
        events["E" + 2 * i] = { kind: "basic", label: "Detector " + i + " fails", p: 0.1 };
        inputs.push({ id: "G" + i, label: "Barrier " + i + " fails", gate: "or", inputs: [{ ref: "E" + (2 * i - 1) }, { ref: "E" + 2 * i }] });
      }
      FetaEditor.replaceState({ format: "hfa-feta", version: 2, title: "Many cut sets", top: { id: "TE", label: "Top", gate: "or", inputs }, consequences: [], events });
    });
    const box = async (sel) => page.locator(sel).boundingBox();
    const side = await box(".side"), ev = await box('.view[data-view="events"]'), rs = await box('.view[data-view="results"]');
    expect(ev.y + ev.height).toBeLessThanOrEqual(rs.y);
    expect(Math.abs(rs.y + rs.height - (side.y + side.height))).toBeLessThan(2);
    const body = await page.locator("#results").evaluate((e) => ({ s: e.scrollHeight, c: e.clientHeight }));
    expect(body.s).toBeGreaterThan(body.c);
    await page.locator('.view[data-view="events"] .view-toggle').click();
    const rs2 = await box('.view[data-view="results"]');
    expect(rs2.height).toBeGreaterThan(rs.height);
  });
});
