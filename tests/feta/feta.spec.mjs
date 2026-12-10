import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";

// hfa-feta: the scenarios in docs/design-feta.md.
const T = tool("feta");
const state = (page) => page.evaluate(() => FetaEditor.getState());
const node = (page, key) => page.locator(`.node[data-key="${key}"]`);
const status = (page) => page.locator("#status-message");
const toDiagram = (page) => page.evaluate(() => document.activeElement?.blur());

test.describe("FETA", () => {
  let errors;
  test.beforeEach(async ({ page }) => {
    test.skip(!toolExists(T), `${T.file} not found in the workspace`);
    ({ errors } = await openTool(page, T));
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector(".node");
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("FETA-GATE-1: O switches the gate and Ctrl+Z switches it back", async ({ page }) => {
    await node(page, "t").click();
    await toDiagram(page);
    await page.keyboard.press("o");
    expect((await state(page)).top.gate).toBe("and");
    await page.keyboard.press("ControlOrMeta+z");
    expect((await state(page)).top.gate).toBe("or");
  });

  test("FETA-GATE-2: I adds a basic event under the selected gate event and edits its text", async ({ page }) => {
    await node(page, "t.0").click();
    await toDiagram(page);
    await page.keyboard.press("i");
    await expect(page.locator(".node-editor")).toBeFocused();
    await page.keyboard.type("Pump stops");
    await page.keyboard.press("Enter");
    const s = await state(page);
    const added = s.top.inputs[0].inputs.at(-1);
    expect(s.events[added.ref]).toMatchObject({ kind: "basic", label: "Pump stops" });
  });

  test("FETA-SYM-1: each kind of event has its symbol, and gates are named", async ({ page }) => {
    const titles = await page.locator(".symbol title").allTextContents();
    expect(titles).toEqual(expect.arrayContaining(["Basic event", "Undeveloped event", "House event: occurs"]));
    expect(await page.locator(".gate title").allTextContents()).toEqual(expect.arrayContaining(["AND gate", "OR gate"]));
  });

  test("FETA-ORIENT-1: Horizontal puts the causes left and the consequences right, with rotated symbols", async ({ page }) => {
    await page.click('[data-action="orientHorizontal"]');
    const x = async (k) => (await node(page, k).boundingBox()).x;
    expect(await x("t.0")).toBeLessThan(await x("t"));
    expect(await x("c0")).toBeGreaterThan(await x("t"));
    expect(await page.locator(".gate").first().getAttribute("transform")).toContain("rotate(90)");
    expect(await page.locator(".node-box").first().evaluate((e) => getComputedStyle(e).transform)).toBe("none");
  });

  test("FETA-ORIENT-2: the orientation is a view setting, not part of the analysis", async ({ page }) => {
    await page.click('[data-action="orientHorizontal"]');
    expect(await page.evaluate(() => FetaEditor.hasUnsavedChanges())).toBe(false);
    const [download] = await Promise.all([page.waitForEvent("download"), page.click('[data-action="exportState"]')]);
    expect(fs.readFileSync(await download.path(), "utf8")).not.toMatch(/orient|horizontal|vertical/i);
    await page.reload();
    await expect(page.locator('[data-action="orientHorizontal"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("FETA-CORNER-1: id upper left, link lower left, repeat count lower right", async ({ page }) => {
    const box = node(page, "t.0.1").locator(".node-box");
    const b = await box.boundingBox();
    const at = async (sel) => box.locator(sel).boundingBox();
    const id = await at(".id"), link = await at(".link"), rep = await at(".repeat");
    expect(await box.locator(".id").textContent()).toBe("E2");
    expect(id.x - b.x).toBeLessThan(20); expect(id.y - b.y).toBeLessThan(12);
    expect(link.x - b.x).toBeLessThan(20); expect(b.y + b.height - (link.y + link.height)).toBeLessThan(12);
    expect(b.x + b.width - (rep.x + rep.width)).toBeLessThan(20);
    await expect(box.locator(".repeat")).toHaveText("2");
  });

  test("FETA-CORNER-3: causes and consequences have rounded corners, failing barriers square ones, and the id stays clear of the curve", async ({ page }) => {
    const radius = (key) => node(page, key).locator(".node-box").evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius));
    for (const key of ["c0", "t.0.0", "t.0.2", "t.1"]) expect(await radius(key)).toBe(16); // consequence and the causes E1 (basic), E3 (house), E4 (undeveloped)
    for (const key of ["t", "t.0", "t.0.1", "c0.0"]) expect(await radius(key)).toBeLessThan(4); // top event, gate event and failing barriers (E2, E5)
    const box = node(page, "c0").locator(".node-box");
    const b = await box.boundingBox(), id = await box.locator(".id").boundingBox();
    expect(id.x - b.x).toBeGreaterThanOrEqual(12);
  });

  test("FETA-CORNER-4: preventive and reactive barriers are drawn the same way", async ({ page }) => {
    const look = (key) => node(page, key).locator(".node-box").evaluate((e) => {
      const c = getComputedStyle(e);
      return [e.className, c.backgroundColor, c.borderTopStyle, c.borderTopColor, c.borderTopLeftRadius, e.querySelector(".link")?.textContent].join("|");
    });
    expect(await look("t.0.1")).toBe(await look("c1.1")); // E2 before and after the top event
    expect(await look("t.0.1")).toContain("status-partly");
    for (const key of ["t.0", "t.1"]) expect(await look(key)).not.toContain("status-"); // G1, E4
  });

  test("FETA-LAYOUT-1: the drawing is compact", async ({ page }) => {
    const gaps = (o) => page.evaluate((o) => {
      FetaEditor.setOrientation(o);
      const r = [...document.querySelectorAll(".node-box")].map((e) => e.getBoundingClientRect());
      const vertical = o === "vertical";
      const same = [], across = [];
      for (const a of r) for (const c of r) {
        if (a === c) continue;
        const sameLevel = vertical ? Math.abs(a.top - c.top) < 1 : Math.abs(a.left - c.left) < 1;
        const g = vertical ? (sameLevel ? c.left - a.right : c.top - a.bottom) : (sameLevel ? c.top - a.bottom : c.left - a.right);
        if (g >= 0) (sameLevel ? same : across).push(g);
      }
      const s = document.querySelector("svg.diagram");
      return { same: Math.min(...same), across: Math.min(...across), area: s.width.baseVal.value * s.height.baseVal.value };
    }, o);
    const v = await gaps("vertical"), h = await gaps("horizontal");
    for (const g of [v, h]) { expect(g.same).toBeLessThanOrEqual(16); expect(g.across).toBeLessThanOrEqual(64); }
    expect(v.area).toBeLessThanOrEqual(0.8 * 840 * 808); // the example, against 2026-12-08
    expect(h.area).toBeLessThanOrEqual(0.8 * 1384 * 480);
  });

  test("FETA-CORNER-2: a linked event has the status fill and letter; an unlinked one is neutral", async ({ page }) => {
    const linked = node(page, "t.0.1").locator(".node-box");
    await expect(linked).toHaveClass(/status-partly/);
    await expect(linked.locator(".link")).toHaveText("P");
    const fill = await linked.evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(fill).toBe("rgb(250, 209, 83)"); // background.warning
    await expect(node(page, "t.0.0").locator(".node-box")).not.toHaveClass(/status-/);
  });

  test("FETA-LINK-1: with one other occurrence, a click on the link jumps there", async ({ page }) => {
    await node(page, "t.0.1").locator(".link").click();
    await expect(node(page, "c1.1")).toHaveClass(/is-selected/);
  });

  test("FETA-LINK-2: right-click offers Show links", async ({ page }) => {
    await node(page, "c0.0").click({ button: "right" });
    await expect(page.locator(".context-menu")).toContainText("Show links");
  });

  test("FETA-REPEAT-1: a new text on a repeated event applies everywhere, with a warning", async ({ page }) => {
    await node(page, "t.0.1").click();
    await toDiagram(page);
    await page.keyboard.press("Enter");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Barrier X is bypassed");
    await page.keyboard.press("Enter");
    await expect(node(page, "c1.1")).toContainText("Barrier X is bypassed");
    await expect(status(page)).toContainText("2 times");
  });

  test("FETA-CALC-1: repeated events are not counted as independent", async ({ page }) => {
    const r = await page.evaluate(() => FetaEditor.evaluate());
    expect(r.consequences[1].value).toBeCloseTo(5.495e-5, 9);
    expect(r.top.value).toBeCloseTo(1 - 0.999 * 0.999, 9);
    expect(r.top.cutSets).toEqual([["E4"], ["E1", "E2"]]);
  });

  test("FETA-CALC-2: without every probability the analysis is qualitative", async ({ page }) => {
    await page.evaluate(() => { const s = FetaEditor.getState(); delete s.events.E1.p; FetaEditor.replaceState(s); });
    await expect(page.locator("#results")).toContainText("Qualitative");
    await expect(page.locator("#results")).toContainText("E1");
  });

  test("FETA-CALC-3: a house event switched off removes its branch", async ({ page }) => {
    await page.evaluate(() => { const s = FetaEditor.getState(); s.events.E3.state = false; FetaEditor.replaceState(s); });
    expect((await page.evaluate(() => FetaEditor.evaluate())).top.cutSets).toEqual([["E4"]]);
  });

  test("FETA-FILE-1: Save writes the format note first, and the file opens unchanged", async ({ page }) => {
    const [download] = await Promise.all([page.waitForEvent("download"), page.click('[data-action="exportState"]')]);
    const text = fs.readFileSync(await download.path(), "utf8");
    const obj = JSON.parse(text);
    expect(Object.keys(obj)[0]).toBe("$comment");
    expect(obj.$comment).toEqual(await page.evaluate(() => FetaEditor.formatNote));
    await page.setInputFiles("#import-state-file", { name: "a.json", mimeType: "application/json", buffer: Buffer.from(text) });
    await expect(status(page)).toContainText("Opened a.json");
    expect(await page.evaluate(() => FetaEditor.hasUnsavedChanges())).toBe(false);
  });

  test("FETA-FILE-2: a broken file is not opened", async ({ page }) => {
    const before = await state(page);
    const bad = { ...before, top: { ...before.top, inputs: [{ ref: "E99" }] } };
    await page.setInputFiles("#import-state-file", { name: "bad.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(bad)) });
    await expect(status(page)).toContainText("E99");
    expect(await state(page)).toEqual(before);
  });

  test("FETA-NAV-1: arrows indicate, Ctrl/⌘+Enter selects, Enter edits", async ({ page }) => {
    await node(page, "t").hover();
    await page.mouse.move(0, 0);
    await toDiagram(page);
    await page.keyboard.press("ArrowDown");
    await expect(page.locator(".node.is-indicated")).toHaveCount(1);
    const key = await page.locator(".node.is-indicated").getAttribute("data-key");
    expect(key).toMatch(/^t\.\d$/);
    await expect(page.locator(".node.is-selected")).toHaveCount(0);
    await page.keyboard.press(" ");
    await expect(page.locator(".node.is-selected")).toHaveCount(0);
    await page.keyboard.press("ControlOrMeta+Enter");
    await expect(node(page, key)).toHaveClass(/is-selected/);
    await page.keyboard.press("Enter");
    await expect(page.locator(".node-editor")).toBeFocused();
    await expect(node(page, key)).toHaveClass(/is-editing/);
  });

  test("FETA-NAV-2: Enter confirms and selects, Esc cancels and leaves only the indication", async ({ page }) => {
    await node(page, "t.0").click();
    await toDiagram(page);
    await page.keyboard.press("F2");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Cause path B");
    await page.keyboard.press("Enter");
    expect((await state(page)).top.inputs[0].label).toBe("Cause path B");
    await expect(node(page, "t.0")).toHaveClass(/is-selected/);
    await page.keyboard.press("Enter");
    await page.keyboard.type("discarded");
    await page.keyboard.press("Escape");
    expect((await state(page)).top.inputs[0].label).toBe("Cause path B");
    await expect(page.locator(".node.is-selected")).toHaveCount(0);
    await expect(node(page, "t.0")).toHaveClass(/is-indicated/);
  });

  test("FETA-NAV-3: the mouse indicates and selects but never edits; the indication look is the hovered shadow", async ({ page }) => {
    await node(page, "t.1").hover();
    await expect(node(page, "t.1")).toHaveClass(/is-indicated/);
    await expect(page.locator(".node.is-selected")).toHaveCount(0);
    await node(page, "t.1").dblclick();
    await expect(node(page, "t.1")).toHaveClass(/is-selected/);
    await expect(page.locator(".node-editor")).toHaveCount(0);
    const shadow = await node(page, "t.1").locator(".node-box").evaluate((e) => getComputedStyle(e).boxShadow);
    expect(shadow).toContain("0px 0px 2px 4px");
    await page.mouse.move(2, 2);
    await expect(page.locator(".node.is-indicated")).toHaveCount(0);
    await toDiagram(page);
    await page.keyboard.press("ArrowLeft");
    await expect(node(page, "t.0")).toHaveClass(/is-indicated/);
    // A click takes the keys from the AI question field: Enter then edits the event instead of sending.
    await page.locator(".ai-panel textarea").first().focus();
    await node(page, "t.1").click();
    await page.keyboard.press("Enter");
    await expect(page.locator(".node-editor")).toBeFocused();
  });

  test("FETA-NAV-4: the gate and the symbol of an event share its indication and selection", async ({ page }) => {
    const gate = page.locator('.gate[data-for="t.0"]');
    await gate.hover();
    await expect(node(page, "t.0")).toHaveClass(/is-indicated/);
    await expect(gate).toHaveClass(/is-indicated/);
    expect(await gate.locator("path").evaluate((e) => getComputedStyle(e).filter)).toContain("drop-shadow");
    const sym = page.locator('.symbol[data-for="t.1"]');
    await sym.click();
    await expect(node(page, "t.1")).toHaveClass(/is-selected/);
    await expect(sym).toHaveClass(/is-selected/);
    expect(await sym.locator("> *").first().evaluate((e) => getComputedStyle(e).filter)).toContain("sel-halo");
    await expect(gate).not.toHaveClass(/is-indicated/);
  });

  test("FETA-UNDO-1: Delete is undone with Ctrl+Z and redone with Ctrl+Shift+Z", async ({ page }) => {
    await node(page, "t.0").click();
    await toDiagram(page);
    await page.keyboard.press("Delete");
    expect((await state(page)).top.inputs.map((n) => n.id || n.ref)).toEqual(["E4"]);
    await page.keyboard.press("ControlOrMeta+z");
    expect((await state(page)).top.inputs[0].inputs).toHaveLength(3);
    await page.keyboard.press("ControlOrMeta+Shift+z");
    expect((await state(page)).top.inputs).toHaveLength(1);
  });
});
