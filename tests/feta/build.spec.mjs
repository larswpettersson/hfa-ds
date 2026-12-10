import { test, expect } from "@playwright/test";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";

// hfa-feta: building outward (decision 19 in docs/design-feta.md), the hints and changing an event from the event itself.
// The example: TE = AND(E1, E3, G1), G1 = OR(E2, E5) (barrier B1); C1 = AND(TE, G2), G2 = OR(E5, E4) (barrier B2); C2.
const T = tool("feta");
const state = (page) => page.evaluate(() => FetaEditor.getState());
const node = (page, key) => page.locator(`.node[data-key="${key}"]`);
const status = (page) => page.locator("#status-message");
const toDiagram = (page) => page.evaluate(() => document.activeElement?.blur());
const button = (page, action) => page.locator(`.panel-head [data-action="${action}"]`);
const pick = async (page, key) => { await node(page, key).click(); await toDiagram(page); };
const menuItem = (page, text) => page.locator(".context-menu button", { hasText: text });

test.describe("FETA building outward", () => {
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

  test("FETA-ADD-1: the Diagram header has the commands, each with its key as an underlined letter", async ({ page }) => {
    const want = [["addCause", "Add Cause", "C"], ["addSibling", "Add Sibling", "S"], ["addGateEvent", "Add Gate Event", "G"], ["addPreventiveBarrier", "Add Preventive Barrier", "B"],
      ["addReactiveBarrier", "Add Reactive Barrier", "R"], ["addConsequence", "Add Consequence", "Q"], ["toggleGate", "AND/OR", "O"]];
    for (const [action, text, key] of want) {
      await expect(button(page, action)).toHaveText(text);
      await expect(button(page, action)).toHaveAttribute("aria-keyshortcuts", key);
      expect((await button(page, action).locator(".ul").textContent()).toUpperCase()).toBe(key);
    }
    await expect(page.locator('.panel-head [data-action="addInput"]')).toHaveCount(0);
  });

  test("FETA-ADD-2: C on the top event adds a cause outward; it is selected and its text is edited at once", async ({ page }) => {
    await pick(page, "t");
    await page.keyboard.press("c");
    await expect(page.locator(".node-editor")).toBeFocused();
    await expect(page.locator(".node-editor")).toHaveValue("");
    await expect(node(page, "t.3")).toHaveClass(/is-selected/);
    await page.keyboard.type("Pump fails");
    await page.keyboard.press("Enter");
    const s = await state(page);
    expect(s.events[s.top.inputs[3].ref]).toEqual({ kind: "basic", label: "Pump fails" });
    await expect(node(page, "t.3")).toHaveClass(/is-selected/);
  });

  test("FETA-ADD-3: the buttons and the keys do the same", async ({ page }) => {
    await pick(page, "t.2");
    await button(page, "addCause").click();
    await page.keyboard.press("Enter");
    await pick(page, "t.2");
    await page.keyboard.press("c");
    await page.keyboard.press("Enter");
    expect((await state(page)).top.inputs[2].inputs).toHaveLength(4);
  });

  test("FETA-ADD-4: a list is typed with the keyboard: C, text, Enter, S, text, Enter", async ({ page }) => {
    await pick(page, "t");
    for (const [k, text] of [["c", "Pump fails"], ["s", "Valve fails"], ["s", "Pipe breaks"]]) {
      await page.keyboard.press(k);
      await page.keyboard.type(text);
      await page.keyboard.press("Enter");
    }
    const s = await state(page);
    expect(s.top.inputs.slice(3).map((n) => s.events[n.ref].label)).toEqual(["Pump fails", "Valve fails", "Pipe breaks"]);
  });

  test("FETA-ADD-5: C on a leaf develops it into an intermediate event with an OR gate, in one undo step", async ({ page }) => {
    await pick(page, "t.0");
    await page.keyboard.press("c");
    await page.keyboard.type("Seal wears");
    await page.keyboard.press("Enter");
    let s = await state(page);
    expect(s.top.inputs[0]).toMatchObject({ id: "G3", label: "Initiating failure", gate: "or" });
    expect(s.events[s.top.inputs[0].inputs[0].ref].label).toBe("Seal wears");
    expect(s.events.E1).toBeUndefined();
    await page.keyboard.press("ControlOrMeta+z");
    await page.keyboard.press("ControlOrMeta+z");
    s = await state(page);
    expect(s.top.inputs[0]).toEqual({ ref: "E1" });
    // A repeated event is one event: it is not developed in one of its places.
    await pick(page, "t.2.1");
    await page.keyboard.press("c");
    await expect(status(page)).toContainText("occurs 2 times");
    await expect(button(page, "addCause")).toBeDisabled();
  });

  test("FETA-ADD-6: G adds a layer inward, also over several selected siblings", async ({ page }) => {
    await pick(page, "t.2.0");
    await page.keyboard.press("g");
    await page.keyboard.press("Escape");
    let s = await state(page);
    expect(s.top.inputs[2].inputs[0]).toMatchObject({ id: "G3", gate: "or", inputs: [{ ref: "E2" }] });
    await page.keyboard.press("ControlOrMeta+z");
    await node(page, "t.2.0").click();
    await node(page, "t.2.1").click({ modifiers: ["Shift"] });
    await expect(page.locator(".node.is-selected")).toHaveCount(2);
    await toDiagram(page);
    await page.keyboard.press("g");
    await page.keyboard.press("Escape");
    s = await state(page);
    expect(s.top.inputs[2].inputs).toEqual([{ id: "G3", label: "", gate: "or", inputs: [{ ref: "E2" }, { ref: "E5" }] }]);
    await node(page, "t.0").click();
    await node(page, "c0.0").click({ modifiers: ["Shift"] });
    await expect(button(page, "addGateEvent")).toBeDisabled(); // not the same parent
  });

  test("FETA-ADD-7: B puts a preventive barrier on the path: one more AND input, or the cause is wrapped as \"not stopped\"", async ({ page }) => {
    // E1 is under the AND of the top event: the barrier is one more input next to it.
    await pick(page, "t.0");
    await page.keyboard.press("b");
    await page.keyboard.type("Barrier Z fails");
    await page.keyboard.press("Enter");
    let s = await state(page);
    expect(s.top.inputs.map((n) => n.ref || n.id)).toEqual(["E1", "E6", "E3", "G1"]);
    expect(s.events.E6).toEqual({ kind: "basic", label: "Barrier Z fails", barrier: { status: "unknown" } });
    // E2 is under the OR of G1: it becomes "Detector fails not stopped" = E2 AND the barrier fails.
    await pick(page, "t.3.0");
    await page.keyboard.press("b");
    await page.keyboard.press("Escape");
    s = await state(page);
    expect(s.top.inputs[3].inputs[0]).toMatchObject({ id: "G3", label: "Detector fails not stopped", gate: "and", inputs: [{ ref: "E2" }, { ref: "E7" }] });
    // B again on E2 adds to the same AND; no new layer.
    await pick(page, "t.3.0.0");
    await page.keyboard.press("b");
    await page.keyboard.press("Escape");
    s = await state(page);
    expect(s.top.inputs[3].inputs[0].inputs.map((n) => n.ref)).toEqual(["E2", "E8", "E7"]);
    await expect(node(page, "t.3.0.1").locator(".node-box")).toHaveClass(/barrier/);
  });

  test("FETA-ADD-8: B on the top event gives a barrier common to every cause", async ({ page }) => {
    await pick(page, "t");
    await page.keyboard.press("o"); // TE = OR(E1, E3, G1)
    await page.keyboard.press("b");
    await page.keyboard.press("Escape");
    const s = await state(page);
    expect(s.top.gate).toBe("and");
    expect(s.top.inputs[0]).toMatchObject({ id: "G3", label: "Causes", gate: "or" });
    expect(s.top.inputs[0].inputs.map((n) => n.ref || n.id)).toEqual(["E1", "E3", "G1"]);
    expect(s.events[s.top.inputs[1].ref].barrier).toEqual({ status: "unknown" });
  });

  test("FETA-ADD-9: R adds a reactive barrier to a consequence; B and R each work on their own side only", async ({ page }) => {
    await pick(page, "c1");
    await expect(button(page, "addPreventiveBarrier")).toBeDisabled();
    await page.keyboard.press("r");
    await page.keyboard.type("Alarm fails");
    await page.keyboard.press("Enter");
    const s = await state(page);
    expect(s.events[s.consequences[1].inputs[0].ref]).toMatchObject({ label: "Alarm fails", barrier: { status: "unknown" } });
    await pick(page, "t");
    await expect(button(page, "addReactiveBarrier")).toBeDisabled();
    await page.keyboard.press("r");
    await expect(status(page)).toContainText("reactive barrier goes between");
  });

  test("FETA-ADD-10: Q on a consequence adds a consequence that follows it, and the first one is drawn square", async ({ page }) => {
    await pick(page, "c0");
    await page.keyboard.press("q");
    await page.keyboard.type("Equipment damage");
    await page.keyboard.press("Enter");
    const s = await state(page);
    expect(s.consequences[2]).toMatchObject({ id: "C3", label: "Equipment damage", after: "C1" });
    const radius = (key) => node(page, key).locator(".node-box").evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius));
    expect(await radius("c0")).toBeLessThan(4);
    expect(await radius("c2")).toBe(16);
    const y = async (k) => (await node(page, k).boundingBox()).y;
    expect(await y("c2")).toBeLessThan(await y("c0")); // outward, above C1 in the vertical layout
    const r = await page.evaluate(() => FetaEditor.evaluate());
    expect(r.consequences[2].value).toBeCloseTo(r.consequences[0].value, 12);
    // With nothing on the consequence side selected, Q follows the top event.
    await pick(page, "t");
    await page.keyboard.press("q");
    await page.keyboard.press("Escape");
    expect((await state(page)).consequences[3].after).toBeUndefined();
  });

  test("FETA-ADD-11: the letter keys are off while typing", async ({ page }) => {
    await pick(page, "t.2");
    await page.keyboard.press("Enter");
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("cbrqsgo");
    await page.keyboard.press("Enter");
    const s = await state(page);
    expect(s.top.inputs[2].label).toBe("cbrqsgo");
    expect(s.top.inputs[2].inputs).toHaveLength(2);
    expect(s.consequences).toHaveLength(2);
  });

  test("FETA-HINT-1: a consequence without a reactive barrier gets a hint, and the hint selects it", async ({ page }) => {
    const hint = page.locator("#results .hint", { hasText: "C2 follows the top event with no reactive barrier" });
    await expect(hint).toBeVisible();
    await hint.click();
    await expect(node(page, "c1")).toHaveClass(/is-selected/);
  });

  test("FETA-HINT-2: a barrier that is a leaf gets a hint to develop it, and it is still allowed", async ({ page }) => {
    await pick(page, "c1");
    await page.keyboard.press("r");
    await page.keyboard.press("Escape");
    await expect(page.locator("#results .hint", { hasText: "E6 is a barrier that is not developed" })).toBeVisible();
    await expect(page.locator("#results .hint", { hasText: "C2 follows" })).toHaveCount(0);
  });

  test("FETA-HINT-3: a barrier alone under an OR gate gets a hint", async ({ page }) => {
    await node(page, "t.2.0").click({ button: "right" });
    await menuItem(page, "Mark as barrier").click();
    await expect(page.locator("#results .hint", { hasText: "E2 is an input of the OR gate of G1" })).toBeVisible();
  });

  test("FETA-HINT-4: a developed barrier without a link to the library gets a hint", async ({ page }) => {
    await expect(page.locator("#results .hint", { hasText: "G1" })).toHaveCount(0);
    await page.evaluate(() => { const s = FetaEditor.getState(); delete s.top.inputs[2].barrier.ref; FetaEditor.replaceState(s); });
    await expect(page.locator("#results .hint", { hasText: "G1 is not linked to the barrier library" })).toBeVisible();
  });

  test("FETA-PROP-1: the gate, kind, barrier marking and status are changed from the event itself", async ({ page }) => {
    await node(page, "c0.0.1").click({ button: "right" });
    await menuItem(page, "Condition (house)").click();
    expect((await state(page)).events.E4).toMatchObject({ kind: "house", state: true });
    await node(page, "c0.0.1").click({ button: "right" });
    await expect(page.locator(".context-menu")).toContainText("Gate of G2");
    await menuItem(page, /^AND/).click();
    expect((await state(page)).consequences[0].inputs[0].gate).toBe("and");
    await node(page, "t.0").click({ button: "right" });
    await menuItem(page, "Mark as barrier").click();
    await node(page, "t.0").click({ button: "right" });
    await menuItem(page, "Status: partly implemented").click();
    expect((await state(page)).events.E1.barrier).toEqual({ status: "partly" });
    await expect(node(page, "t.0").locator(".node-box")).toHaveClass(/status-partly/);
    expect(await node(page, "t.0").locator(".node-box").evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius))).toBeLessThan(4);
    // The keyboard: Shift+F10 opens the same menu for the selected event.
    await pick(page, "t.0");
    await page.keyboard.press("Shift+F10");
    await expect(menuItem(page, "Not a barrier")).toBeVisible();
    await expect(page.locator(".context-menu button:focus")).toHaveCount(1);
    await menuItem(page, "Not a barrier").click();
    expect((await state(page)).events.E1.barrier).toBeUndefined();
    await expect(node(page, "t.0").locator(".node-box")).not.toHaveClass(/barrier/);
  });
});
