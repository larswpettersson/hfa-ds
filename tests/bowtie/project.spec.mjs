import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { tool, toolExists } from "../lib/tools.mjs";
import { openTool } from "../lib/page.mjs";

/* Projects and chain links (docs/design-bowtie.md: BOWTIE-PROJ, BOWTIE-UID, BOWTIE-CHAIN, BOWTIE-CRUMB and BOWTIE-FILE 4–8).
   The folder is the "Bana" project of the requirements. The browser's folder picker cannot be driven, so it is replaced
   by folder handles that keep the files in window.disk and list the writes in window.writes. */
const T = tool("bowtie");

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const card = (id, u, row, description, links) => ({ id, uid: u, domId: `c-${id}`, idTagId: `id-${id}`, description, row, connectorTarget: "id-TE", ...(links ? { links } : {}) });
const diagram = (n, name, causes, consequences) => ({
  version: 1, uid: uid(n), meta: { seq: { cause: causes.length, preventiveBarrier: 0, reactiveBarrier: 0, consequence: consequences.length } },
  hazard: { id: "HZ", label: `${name} hazard` }, topEvent: { id: "TE", label: `${name} event` },
  left: { rows: causes.length, barrierCols: 0, causes, barriers: [] },
  right: { rows: consequences.length, barrierCols: 0, consequences, barriers: [] },
});
const json = (o) => JSON.stringify(o, null, 2) + "\n";
const bana = () => ({
  "solkurva.json": json(diagram(1, "Solkurva",
    [card("C1", uid(11), 1, "Hög rälstemperatur"), card("C2", uid(12), 2, "Bristfälligt ballast")],
    [card("K1", uid(13), 1, "Urspårning", [{ diagram: "kollision.json", element: uid(21) }]), card("K2", uid(14), 2, "Försening")])),
  "kollision.json": json(diagram(2, "Kollision", [card("C1", uid(21), 1, "Urspårat tåg")],
    [card("K1", uid(22), 1, "Personskada"), card("K2", uid(23), 2, "Brand", [{ diagram: "brand.json", element: uid(31) }])])),
  "brand.json": json(diagram(3, "Brand", [card("C1", uid(31), 1, "Kollision")], [card("K1", uid(32), 1, "Rökskada")])),
  "bibliotek.json": json({ version: 1, barriers: [{ uid: uid(90), description: "Hastighetsövervakning" }] }),
});

/** Folder access as in Edge and Chrome; with { picker: false } the folder is read with a file input, as in Safari. */
async function setup(page, files, { picker = true } = {}) {
  await page.addInitScript(([files, picker]) => {
    window.disk = files;
    window.writes = [];
    if (!picker) { window.showDirectoryPicker = undefined; return; }
    const handle = (name) => ({
      kind: "file",
      getFile: async () => ({ text: async () => window.disk[name] ?? "" }),
      createWritable: async () => ({ write: async (t) => { window.disk[name] = t; window.writes.push(name); }, close: async () => {} }),
    });
    window.showDirectoryPicker = async () => ({
      entries: async function* () { for (const name of Object.keys(window.disk)) yield [name, handle(name)]; },
      getFileHandle: async (name) => handle(name),
    });
  }, [files, picker]);
}

const message = (page) => page.locator("#statusMessage");
const current = (page) => page.evaluate(() => BowtieProject.current());
const state = (page) => page.evaluate(() => BowtieEditor.getState());
const chip = (page, cardId) => page.locator(`#c-${cardId} .link-chip`);
const crumbs = (page) => page.locator("#crumbs > :not(.sep)");
const goTo = (page, file) => page.locator("#diagramList").selectOption(file);
const openProject = async (page) => {
  await page.click("#openFolder");
  await expect(message(page)).toContainText("Opened");
};
const editText = async (page, selector, text) => {
  await page.locator(selector).click();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
  await page.keyboard.press("Enter");
  await page.evaluate(() => document.activeElement?.blur());
};

let errors;
const start = async (page, files = bana(), options) => {
  test.skip(!toolExists(T), `${T.file} not found in the workspace`);
  await setup(page, files, options);
  ({ errors } = await openTool(page, T));
  await page.evaluate(() => localStorage.clear());
};
test.afterEach(() => expect(errors).toEqual([]));

test.describe("Bowtie: projektläge", () => {
  test("BOWTIE-PROJ-1: en mapp öppnas som projekt", async ({ page }) => {
    await start(page);
    await openProject(page);
    await expect(page.locator("#diagramList option")).toHaveText(["brand", "kollision", "solkurva"]);
    expect(await current(page)).toBe("brand.json");
  });

  test("BOWTIE-PROJ-2: Save skriver bara ändrade filer i mappen", async ({ page }) => {
    await start(page);
    await openProject(page);
    await goTo(page, "solkurva.json");
    await editText(page, "#c-C1", "Solkurva i spåret");
    await page.click('[data-action="exportState"]');
    await expect(message(page)).toHaveText("Saved solkurva.json");
    expect(await page.evaluate(() => window.writes)).toEqual(["solkurva.json"]);
    expect(await page.evaluate(() => window.disk["solkurva.json"])).toContain("Solkurva i spåret");
  });

  test("BOWTIE-PROJ-3: utan File System Access API laddas ändrade filer ned, och projektet som zip", async ({ page }, info) => {
    const dir = info.outputPath("Bana");
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries(bana())) fs.writeFileSync(`${dir}/${name}`, text);
    await start(page, {}, { picker: false });
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.click("#openFolder")]);
    await chooser.setFiles(dir);
    await expect(message(page)).toContainText("Opened 3 diagrams");
    await goTo(page, "solkurva.json");
    await editText(page, "#c-C1", "Ändrad");
    const [file] = await Promise.all([page.waitForEvent("download"), page.click('[data-action="exportState"]')]);
    expect(file.suggestedFilename()).toBe("solkurva.json");
    const [zip] = await Promise.all([page.waitForEvent("download"), page.click("#downloadZip")]);
    const bytes = fs.readFileSync(await zip.path());
    expect(bytes.readUInt32LE(0)).toBe(0x04034b50);
    expect(bytes.readUInt16LE(bytes.length - 22 + 10)).toBe(4); // the three diagrams and bibliotek.json
    for (const name of Object.keys(bana())) expect(bytes.includes(name)).toBe(true);
  });

  test("BOWTIE-PROJ-4: enkelfilsläget fungerar som förut, och en länk visas som bruten", async ({ page }) => {
    await start(page);
    await page.locator("#import-state-file").setInputFiles({ name: "solkurva.json", mimeType: "application/json", buffer: Buffer.from(bana()["solkurva.json"]) });
    await expect(page.locator("#c-K1")).toContainText("Urspårning");
    await expect(chip(page, "K1")).toHaveAttribute("data-state", "broken");
    await expect(page.locator("#diagramList")).toBeHidden();
    await editText(page, "#c-C1", "Ändrad");
    const [file] = await Promise.all([page.waitForEvent("download"), page.click('[data-action="exportState"]')]);
    const saved = JSON.parse(fs.readFileSync(await file.path(), "utf8"));
    expect(saved.right.consequences[0].links).toEqual([{ diagram: "kollision.json", element: uid(21) }]);
  });

  test("BOWTIE-PROJ-5: en trasig fil stoppar inte projektet", async ({ page }) => {
    await start(page, { ...bana(), "trasig.json": "{ nej" });
    await page.click("#openFolder");
    await expect(message(page)).toHaveText("Opened 3 diagrams. Not readable: trasig.json");
  });

  test("BOWTIE-PROJ-6: byte av diagram behåller osparade ändringar och ångra-historiken", async ({ page }) => {
    await start(page);
    await openProject(page);
    await goTo(page, "solkurva.json");
    await editText(page, "#c-C1", "Ändrad");
    await goTo(page, "kollision.json");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await goTo(page, "solkurva.json");
    await expect(page.locator("#c-C1")).toContainText("Ändrad");
    await expect(page.locator("#diagramList option:checked")).toHaveText("solkurva •");
    await page.click('[data-action="undo"]');
    await expect(page.locator("#c-C1")).toContainText("Hög rälstemperatur");
    await expect(page.locator("#diagramList option:checked")).toHaveText("solkurva");
  });
});

test.describe("Bowtie: stabila id:n", () => {
  const all = (s) => [s.uid, ...[s.left.causes, s.left.barriers, s.right.consequences, s.right.barriers].flat().map((x) => x.uid)];
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

  test("BOWTIE-UID-1: en gammal fil får uid vid inläsning, och i projekt räknas den som ändrad", async ({ page }) => {
    const old = diagram(1, "Gammal", [card("C1", undefined, 1, "Orsak")], [card("K1", undefined, 1, "Följd")]);
    delete old.uid;
    await start(page, { "gammal.json": json(old) });
    await openProject(page);
    const s = await state(page);
    all(s).forEach((u) => expect(u).toMatch(UUID));
    expect([s.left.causes[0].id, s.right.consequences[0].id]).toEqual(["C1", "K1"]);
    expect(await page.evaluate(() => BowtieProject.changed())).toEqual(["gammal.json"]);
  });

  test("BOWTIE-UID-2: uid följer med när elementet ändras och flyttas", async ({ page }) => {
    await start(page);
    await openProject(page);
    await goTo(page, "solkurva.json");
    await editText(page, "#c-C2", "Ny text");
    await page.locator("#c-C2").click();
    await page.keyboard.press("ArrowUp");
    await page.click('[data-action="exportState"]');
    await expect(message(page)).toContainText("Saved");
    const saved = JSON.parse(await page.evaluate(() => window.disk["solkurva.json"]));
    expect(saved.left.causes.find((c) => c.id === "C2")).toMatchObject({ uid: uid(12), row: 1, description: "Ny text" });
  });
});

test.describe("Bowtie: kedjelänkar", () => {
  test.beforeEach(async ({ page }) => {
    await start(page);
    await openProject(page);
    await goTo(page, "solkurva.json");
  });

  test("BOWTIE-CHAIN-1: länkikonen sitter nere till vänster på konsekvensen och på orsaken", async ({ page }) => {
    await expect(chip(page, "K1")).toHaveAttribute("aria-label", "Linked to kollision C1");
    const [c, k] = [await chip(page, "K1").boundingBox(), await page.locator("#c-K1").boundingBox()];
    expect(c.x - k.x).toBeLessThan(10);
    expect(k.y + k.height - (c.y + c.height)).toBeLessThan(12);
    await goTo(page, "kollision.json");
    await expect(chip(page, "C1")).toHaveAttribute("aria-label", "Linked from solkurva K1");
  });

  test("BOWTIE-CHAIN-2: bara utgående länkar sparas", async ({ page }) => {
    await editText(page, "#c-K2", "Sena tåg");
    await goTo(page, "kollision.json");
    await editText(page, "#c-K1", "Skadade");
    await page.click('[data-action="exportState"]');
    await expect(message(page)).toContainText("Saved");
    const disk = await page.evaluate(() => window.disk);
    expect(JSON.parse(disk["solkurva.json"]).right.consequences[0].links).toHaveLength(1);
    expect(JSON.parse(disk["kollision.json"]).left.causes[0]).not.toHaveProperty("links");
  });

  test("BOWTIE-CHAIN-4: indexet följer ändringarna", async ({ page }) => {
    await page.locator("#c-K1").click();
    await page.keyboard.press("k");
    const dialog = page.locator(".link-dialog");
    await dialog.getByRole("checkbox", { name: "C1 Urspårat tåg" }).uncheck();
    await dialog.getByRole("button", { name: "OK" }).click();
    await expect(chip(page, "K1")).toHaveCount(0);
    await goTo(page, "kollision.json");
    await expect(chip(page, "C1")).toHaveCount(0);
  });

  test("BOWTIE-CHAIN-5: användaren skapar en kedjelänk, som går att ångra", async ({ page }) => {
    await page.locator("#c-K2").click();
    await page.getByRole("button", { name: "Link consequence" }).click();
    const dialog = page.locator(".link-dialog");
    await dialog.locator("fieldset", { hasText: "brand" }).getByRole("checkbox").check();
    await dialog.getByRole("button", { name: "OK" }).click();
    await expect(chip(page, "K2")).toHaveAttribute("aria-label", "Linked to brand C1");
    expect((await state(page)).right.consequences[1].links).toEqual([{ diagram: "brand.json", element: uid(31) }]);
    await page.click('[data-action="undo"]');
    await expect(chip(page, "K2")).toHaveCount(0);
    expect((await state(page)).right.consequences[1]).not.toHaveProperty("links");
  });

  test("an AI patch keeps the links and ids of the elements it changes", async ({ page }) => {
    await page.evaluate(() => {
      const { compact } = BowtieAssist.applyPatch(BowtieEditor.getState(), { patch: true, consequences: [{ id: "K1", description: "Ny" }] });
      BowtieEditor.replaceState(BowtieAssist.toState(compact, BowtieEditor.getState()));
    });
    expect((await state(page)).right.consequences[0]).toMatchObject({ uid: uid(13), description: "Ny", links: [{ diagram: "kollision.json", element: uid(21) }] });
  });
});

test("BOWTIE-CHAIN-3: en länk utan mål visas som bruten, och står kvar i filen", async ({ page }) => {
  const files = bana();
  delete files["kollision.json"];
  await start(page, files);
  await openProject(page);
  await goTo(page, "solkurva.json");
  await expect(chip(page, "K1")).toHaveAttribute("data-state", "broken");
  await chip(page, "K1").click();
  await expect(message(page)).toContainText("The target is missing");
  expect(await current(page)).toBe("solkurva.json");
  await editText(page, "#c-C1", "Ändrad");
  await page.click('[data-action="exportState"]');
  await expect(message(page)).toContainText("Saved");
  expect(JSON.parse(await page.evaluate(() => window.disk["solkurva.json"])).right.consequences[0].links).toEqual([{ diagram: "kollision.json", element: uid(21) }]);
});

test("a renamed target file is found by the cause's uid, and the link is corrected at the next Save", async ({ page }) => {
  const files = bana();
  files["sammanstotning.json"] = files["kollision.json"];
  delete files["kollision.json"];
  await start(page, files);
  await openProject(page);
  await goTo(page, "solkurva.json");
  await expect(chip(page, "K1")).toHaveAttribute("aria-label", "Linked to sammanstotning C1");
  expect(await page.evaluate(() => BowtieProject.changed())).toEqual(["solkurva.json"]);
});

test("a copied file is detected, and gets new ids when the user agrees", async ({ page }) => {
  const files = bana();
  files["brand kopia.json"] = files["brand.json"];
  await start(page, files);
  await page.click("#openFolder");
  await page.getByRole("button", { name: "Give new ids" }).click();
  await expect(message(page)).toContainText("Opened 4 diagrams");
  expect(await page.evaluate(() => BowtieProject.changed())).toEqual(["brand kopia.json"]);
});

test.describe("Bowtie: navigering mellan diagram", () => {
  test.beforeEach(async ({ page }) => {
    await start(page);
    await openProject(page);
    await goTo(page, "solkurva.json");
  });

  test("BOWTIE-CRUMB-1: ett klick på länken öppnar målet, markerat", async ({ page }) => {
    await chip(page, "K1").click();
    expect(await current(page)).toBe("kollision.json");
    await expect(page.locator("#c-C1")).toHaveClass(/is-selected/);
    await expect(crumbs(page)).toHaveText(["solkurva", "kollision"]);
  });

  test("BOWTIE-CRUMB-2: stigen växer och varje steg är klickbart", async ({ page }) => {
    await chip(page, "K1").click();
    await chip(page, "K2").click();
    await expect(crumbs(page)).toHaveText(["solkurva", "kollision", "brand"]);
    await crumbs(page).first().click();
    await expect(crumbs(page)).toHaveText(["solkurva"]);
    await expect(page.locator("#c-K1")).toHaveClass(/is-selected/);
  });

  test("BOWTIE-CRUMB-3: tillbaka landar där man var, med samma rullning", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 700 });
    const wrap = page.locator(".bowtie-wrap");
    await chip(page, "K1").scrollIntoViewIfNeeded();
    const left = await wrap.evaluate((e) => e.scrollLeft);
    expect(left).toBeGreaterThan(0);
    await chip(page, "K1").click();
    await expect(crumbs(page)).toHaveCount(2);
    await page.goBack();
    await expect(crumbs(page)).toHaveText(["solkurva"]);
    await expect(page.locator("#c-K1")).toHaveClass(/is-selected/);
    expect(await wrap.evaluate((e) => e.scrollLeft)).toBe(left);
  });

  test("BOWTIE-CRUMB-4: webbläsarens bakåt- och framåtknapp följer stigen", async ({ page }) => {
    await chip(page, "K1").click();
    await chip(page, "K2").click();
    await page.goBack();
    await expect(crumbs(page)).toHaveText(["solkurva", "kollision"]);
    await expect(page.locator("#c-K2")).toHaveClass(/is-selected/);
    await page.goForward();
    await expect(crumbs(page)).toHaveText(["solkurva", "kollision", "brand"]);
    await expect(page.locator("#c-C1")).toHaveClass(/is-selected/);
  });

  test("BOWTIE-CRUMB-5: länken följs med tangentbordet", async ({ page }) => {
    await chip(page, "K1").focus();
    await page.keyboard.press("Enter");
    expect(await current(page)).toBe("kollision.json");
    await page.goBack();
    await expect(crumbs(page)).toHaveCount(1);
    await page.locator("#c-K1").click();
    await page.keyboard.press("o");
    await expect(page.locator("#c-C1")).toHaveClass(/is-selected/);
    expect(await current(page)).toBe("kollision.json");
  });
});

test.describe("Bowtie: filformatet i projekt", () => {
  const save = async (page) => {
    const [file] = await Promise.all([page.waitForEvent("download"), page.click('[data-action="exportState"]')]);
    return fs.readFileSync(await file.path(), "utf8");
  };
  const open = (page, text) => page.locator("#import-state-file").setInputFiles({ name: "d.json", mimeType: "application/json", buffer: Buffer.from(text) });

  test("BOWTIE-FILE-4: en fil utan de nya fälten öppnas som i dag", async ({ page }) => {
    await start(page);
    const old = diagram(1, "Gammal", [card("C1", undefined, 1, "Orsak")], [card("K1", undefined, 1, "Följd")]);
    delete old.uid;
    let asked = 0;
    page.on("dialog", (d) => { asked++; d.accept(); });
    await open(page, json(old));
    await expect(page.locator("#c-C1")).toContainText("Orsak");
    await expect(page.locator(".link-chip")).toHaveCount(0);
    expect(asked).toBe(0);
    expect(await page.evaluate(() => BowtieEditor.hasUnsavedChanges())).toBe(false);
  });

  test("BOWTIE-FILE-5: att spara utan ändring ger samma fil", async ({ page }) => {
    await start(page);
    await page.click('[data-action="addCause"]');
    const first = await save(page);
    await open(page, first);
    expect(await save(page)).toBe(first);
  });

  test("BOWTIE-FILE-6: en ändring i en text ger en rads skillnad", async ({ page }) => {
    await start(page);
    const before = (await save(page)).split("\n");
    await editText(page, "#c-C1", "Annan text");
    const after = (await save(page)).split("\n");
    expect(after.length).toBe(before.length);
    expect(after.filter((line, i) => line !== before[i])).toHaveLength(1);
  });

  test("BOWTIE-FILE-7: varken författare, tidsstämplar eller tema sparas", async ({ page }) => {
    await start(page);
    await page.click('[data-action="toggleTheme"]');
    const text = await save(page);
    const saved = JSON.parse(text);
    expect(saved.meta).not.toHaveProperty("theme");
    expect(text).not.toMatch(/"(author|date|time|timestamp|created|modified|updated)(At|By)?"\s*:/i);
  });

  test("BOWTIE-FILE-8: tomma valfria fält utelämnas", async ({ page }) => {
    await start(page);
    const s = await state(page);
    s.right.consequences[0].links = [];
    await page.evaluate((s) => BowtieEditor.replaceState(s), s);
    const saved = JSON.parse(await save(page));
    saved.right.consequences.forEach((k) => expect(k).not.toHaveProperty("links"));
    saved.left.barriers.forEach((b) => expect(b).not.toHaveProperty("ref"));
  });
});
