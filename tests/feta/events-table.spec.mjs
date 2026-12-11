import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";

// hfa-feta: the Events table and the drag bars (decisions 16 and 17 in docs/design-feta.md).
const T = tool("feta");
const state = (page) => page.evaluate(() => FetaEditor.getState());
const node = (page, key) => page.locator(`.node[data-key="${key}"]`);
const row = (page, ref) => page.locator(`#events-table tr[data-ref="${ref}"]`);
const cell = (page, ref, col) => row(page, ref).locator(`td[data-col="${col}"]`);
const width = (page, sel) => page.locator(sel).evaluate((e) => Math.round(e.getBoundingClientRect().width));

test.describe("FETA Events table", () => {
  let errors;
  test.beforeEach(async ({ page }) => {
    test.skip(!toolExists(T), `${T.file} not found in the workspace`);
    await page.setViewportSize({ width: 1440, height: 900 });
    ({ errors } = await openTool(page, T));
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector(".node");
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("FETA-TABLE-1: one row per cause; a repeated event is one row; gate events are not rows", async ({ page }) => {
    const ids = await page.locator("#events-table tbody tr").evaluateAll((rs) => rs.map((r) => r.dataset.ref));
    expect(ids).toEqual(["E1", "E2", "E3", "E4", "E5"]);
    await expect(page.locator('#events-table td[data-col="id"]', { hasText: /^(TE|G1|G2|C1|C2)$/ })).toHaveCount(0);
    await expect(cell(page, "E3", "p")).toHaveText("yes (on)");
    await expect(page.locator("#events-table th")).toHaveText(["Id", "Text", "Kind", "Probability", "Barrier"]);
    await expect(cell(page, "E1", "barrier")).toHaveText("no");
  });

  test("FETA-TABLE-2: the selection is shared with the diagram", async ({ page }) => {
    await node(page, "t.2.0").click();
    await expect(row(page, "E2")).toHaveClass(/is-selected/);
    await cell(page, "E4", "label").click();
    await expect(node(page, "c0.0.1")).toHaveClass(/is-selected/);
    await expect(row(page, "E2")).not.toHaveClass(/is-selected/);
    await expect(page.locator("#events-table")).toBeFocused();
  });

  test("FETA-TABLE-3: the arrows move between the cells, and ↑/↓ selects the event of the row", async ({ page }) => {
    await cell(page, "E1", "label").click();
    await page.keyboard.press("ArrowDown");
    await expect(node(page, "t.2.0")).toHaveClass(/is-selected/);
    await expect(page.locator("#events-table")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(cell(page, "E2", "kind")).toHaveClass(/is-active/);
    expect((await state(page)).events.E2.label).toBe("Detector fails"); // arrows change nothing
  });

  test("FETA-TABLE-4: Enter edits the cell, Enter saves, Esc cancels, and Ctrl+Z undoes", async ({ page }) => {
    await cell(page, "E1", "p").click();
    await page.keyboard.press("Enter");
    await expect(cell(page, "E1", "p").locator("input")).toBeFocused();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("0.02");
    await page.keyboard.press("Enter");
    expect((await state(page)).events.E1.p).toBe(0.02);
    await expect(page.locator("#events-table")).toBeFocused();
    await page.keyboard.press("ControlOrMeta+z");
    expect((await state(page)).events.E1.p).toBe(0.01);
    await page.keyboard.type("0.5"); // typing starts the edit
    await page.keyboard.press("Escape");
    expect((await state(page)).events.E1.p).toBe(0.01);
    await expect(cell(page, "E1", "p")).toHaveText("0.01");
    // Tab saves and moves on; a select cell edits with Enter
    await cell(page, "E4", "label").click();
    await page.keyboard.press("F2");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Valve jams");
    await page.keyboard.press("Tab");
    expect((await state(page)).events.E4.label).toBe("Valve jams");
    await expect(cell(page, "E4", "kind")).toHaveClass(/is-active/);
    await page.keyboard.press("Enter");
    await cell(page, "E4", "kind").locator("select").selectOption("house");
    await page.keyboard.press("Enter");
    expect((await state(page)).events.E4.kind).toBe("house");
  });

  test("FETA-TABLE-5: an invalid probability is not saved", async ({ page }) => {
    await cell(page, "E1", "p").click();
    await page.keyboard.type("2");
    await page.keyboard.press("Enter");
    await expect(page.locator("#status-message")).toContainText("between 0 and 1");
    expect((await state(page)).events.E1.p).toBe(0.01);
  });

  test("FETA-TABLE-6: Esc with no edit goes back to the diagram with the indication on the selected event", async ({ page }) => {
    await cell(page, "E4", "id").click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#canvas")).toBeFocused();
    await expect(node(page, "c0.0.1")).toHaveClass(/is-indicated/);
    await expect(node(page, "c0.0.1")).toHaveClass(/is-selected/);
  });

  test("FETA-TABLE-7: Add existing input… on a gate event adds a repeated event", async ({ page }) => {
    await node(page, "t.2").click({ button: "right" });
    await page.locator(".context-menu button", { hasText: "Add existing input…" }).click();
    await page.locator(".popover button", { hasText: /^E4 / }).click();
    const s = await state(page);
    expect(s.top.inputs[2].inputs.map((i) => i.ref)).toEqual(["E2", "E5", "E4"]);
    await expect(page.locator(".node .repeat")).toHaveCount(4); // E4 and E5 twice each
  });

  test("FETA-TABLE-8: a cause is made a barrier in the Barrier column, with the keyboard only, and made a cause again", async ({ page }) => {
    await cell(page, "E1", "kind").click();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(cell(page, "E1", "barrier")).toHaveClass(/is-active/);
    await page.keyboard.press("Enter");
    await cell(page, "E1", "barrier").locator("select").selectOption("partly");
    await page.keyboard.press("Enter");
    expect((await state(page)).events.E1.barrier).toEqual({ status: "partly" });
    await expect(cell(page, "E1", "barrier")).toHaveText("partly implemented");
    await expect(node(page, "t.0").locator(".node-box")).toHaveClass(/barrier status-partly/);
    await expect(page.locator('#barriers-table tr[data-ref="E1"]')).toHaveCount(1);
    await page.keyboard.press("Enter");
    await cell(page, "E1", "barrier").locator("select").selectOption("no");
    await page.keyboard.press("Enter");
    expect((await state(page)).events.E1.barrier).toBeUndefined();
    await expect(node(page, "t.0").locator(".node-box")).not.toHaveClass(/barrier/);
    await page.keyboard.press("ControlOrMeta+z");
    expect((await state(page)).events.E1.barrier).toEqual({ status: "partly" });
  });

  test("FETA-BARRIER-1: one row per barrier, developed or a leaf, with its side and form", async ({ page }) => {
    const brow = (id) => page.locator(`#barriers-table tr[data-ref="${id}"]`);
    const ids = await page.locator("#barriers-table tbody tr").evaluateAll((rs) => rs.map((r) => r.dataset.ref));
    expect(ids).toEqual(["G1", "G2"]);
    await expect(brow("G1").locator('td[data-col="side"]')).toHaveText("preventive");
    await expect(brow("G2").locator('td[data-col="side"]')).toHaveText("reactive");
    await expect(brow("G1").locator('td[data-col="status"]')).toHaveText(/partly/);
    await expect(brow("G1").locator('td[data-col="form"]')).toHaveText("developed");
    await expect(page.locator("#barriers-table th")).toHaveText(["Id", "Text", "Side", "Form", "Barrier", "Status"]);
    await node(page, "c0.0").click();
    await expect(brow("G2")).toHaveClass(/is-selected/);
    await brow("G1").locator('td[data-col="label"]').click();
    await expect(node(page, "t.2")).toHaveClass(/is-selected/);
    // A leaf marked as a barrier (not developed yet) is a row too, with the form "basic event".
    await node(page, "t.0").click({ button: "right" });
    await page.locator(".context-menu button", { hasText: "Mark as barrier" }).click();
    await expect(brow("E1").locator('td[data-col="form"]')).toHaveText("basic event");
    await expect(brow("E1").locator('td[data-col="status"]')).toHaveText("unknown");
  });

  test("FETA-BARRIER-2: the link and the status are edited in the Barriers table", async ({ page }) => {
    const bcell = (id, col) => page.locator(`#barriers-table tr[data-ref="${id}"] td[data-col="${col}"]`);
    await bcell("G1", "status").click();
    await page.keyboard.press("Enter");
    await bcell("G1", "status").locator("select").selectOption("implemented");
    await page.keyboard.press("Enter");
    expect((await state(page)).top.inputs[2].barrier).toEqual({ ref: "B1", status: "implemented" });
    await expect(node(page, "t.2").locator(".node-box")).toHaveClass(/status-implemented/);
    await bcell("G2", "barrier").click();
    await page.keyboard.press("F2");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Enter");
    // Without the link it is still a barrier, with its status (decision 6).
    expect((await state(page)).consequences[0].inputs[0].barrier).toEqual({ status: "implemented" });
    await expect(node(page, "c0.0").locator(".node-box")).toHaveClass(/status-implemented/);
    await expect(node(page, "c0.0").locator(".link")).toHaveClass(/unlinked/);
    await page.keyboard.press("ControlOrMeta+z");
    expect((await state(page)).consequences[0].inputs[0].barrier.ref).toBe("B2");
  });
});

test.describe("FETA drag bars", () => {
  let errors;
  test.beforeEach(async ({ page }) => {
    test.skip(!toolExists(T), `${T.file} not found in the workspace`);
    await page.setViewportSize({ width: 1440, height: 900 });
    ({ errors } = await openTool(page, T));
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector(".node");
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("FETA-DRAG-1: dragging the bar widens the middle column, and the width is remembered", async ({ page }) => {
    const before = await width(page, ".side");
    const b = await page.locator("#side-resize").boundingBox();
    await page.mouse.move(b.x + 8, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x - 92, b.y + b.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(await width(page, ".side")).toBe(before + 100);
    await page.reload();
    await page.waitForSelector(".node");
    expect(await width(page, ".side")).toBe(before + 100);
  });

  test("FETA-DRAG-2: the drag bar with the keyboard", async ({ page }) => {
    const before = await width(page, ".side");
    await expect(page.locator("#side-resize")).toHaveAttribute("role", "separator");
    expect(await width(page, "#side-resize")).toBe(16);
    await page.locator("#side-resize").focus();
    await page.keyboard.press("ArrowLeft");
    expect(await width(page, ".side")).toBe(before + 40);
    expect(await page.evaluate(() => document.querySelector(".is-indicated"))).toBeNull(); // the arrow did not move in the diagram
  });

  test("FETA-DRAG-3: the drag bar of the AI panel lies in the gap between the middle column and the AI panel", async ({ page }) => {
    if (await page.locator(".ai-panel").isHidden()) await page.locator(".ai-toggle").first().click();
    await expect(page.locator(".ai-panel")).toBeVisible();
    const side = await page.locator(".side").boundingBox();
    const bar = await page.locator(".ai-resize").boundingBox();
    const panel = await page.locator(".ai-panel").boundingBox();
    expect(bar.width).toBe(16);
    expect(bar.x).toBeGreaterThanOrEqual(side.x + side.width - 1);
    expect(bar.x + bar.width).toBeLessThanOrEqual(panel.x + 1);
    const before = Math.round(panel.width);
    await page.locator(".ai-resize").focus();
    await page.keyboard.press("ArrowLeft");
    expect(Math.round((await page.locator(".ai-panel").boundingBox()).width)).toBe(before + 40);
  });
});
