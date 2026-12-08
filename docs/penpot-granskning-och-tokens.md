# Granska Penpot och exportera tokens till JavaScript

Sammanställning 2026-12-08. Del A beskriver vad som finns i dag för att granska Penpot-filerna. Del B beskriver hur tokens går från Penpot till `tokens.json`, och en metod för att göra dem direkt användbara i JavaScript.

---

## Del A: granska Penpot

### A.1 Verktyg och åtkomst

| Del | Var | Vad den gör |
|---|---|---|
| Penpot-MCP | `.claude/settings.json` (`mcpServers.penpot`, token i `PENPOT_MCP_URL`) | Ger AI:n åtkomst till den öppna Penpot-filen via `execute_code`, `penpot_api_info`, `export_shape` och `high_level_overview` |
| Regler för MCP | `CLAUDE.md` | Läs `penpot.selection` först, använd `penpotUtils.shapeStructure(shape, maxDepth)`, ta inga skärmbilder om ingen ber om det, håll svaren små och hoppa över `high_level_overview` |
| `penpot-relay.mjs` | `hfa-stpa/workbench/` | Lokal relay på 127.0.0.1 som låter STPA-workbench prata med Penpot-MCP utan att token hamnar i sidan |
| Konfigurationsguide | `hfa-bowtie/PENPOT_MCP_SETUP_GUIDE.md` | Hur MCP-nyckeln skapas i Penpot och kopplas in |

### A.2 Vad som går att läsa i Penpot

Enligt [arbetssatt.md](arbetssatt.md) kapitel 1:

| Läses via MCP | API |
|---|---|
| Markeringen och dess hierarki | `penpot.selection`, `penpotUtils.shapeStructure` |
| Fyllningar, kanter, typsnitt, layout (flex och grid) | Egenskaper på formerna (`fills`, `strokes`, `fontSize` …) |
| Tokenbindningar på en form | `shape.tokens` |
| Tokens och teman | `penpot.library.local.tokens` (`sets`, `themes`), `penpotUtils.tokenOverview()` |
| Bibliotekets färger | `penpot.library.local.colors`, returnera bara `{ name, path, color }` |
| Hur en komponent ska implementeras | `LibraryComponent.annotation` (kontrollerat 2026-10-31) |
| Anteckningar | Textlager med prefixet `_not` på boarden. Penpots kommentarer går sannolikt inte att läsa |

När du är osäker på API:t: slå upp det med `penpot_api_info` i stället för att gissa.

### A.3 Granskningar som finns i dag

| Granskning | Var | Kontrollerar |
|---|---|---|
| **Skill `penpot-color-a11y`** | `.claude/skills/penpot-color-a11y/` | Sex färgregler för färgblindhet (simulerad protanopi, deuteranopi, tritanopi, akromatopsi) och projektor, i ljust och mörkt tema. `check-colors.mjs` körs mot `tokens.json` eller mot färger lästa ur Penpot (`--stdin`) |
| **`validate.js`** | `scripts/penpot/` (körs med `execute_code`) | Att Penpot-filen har alla tokens i `tokens.json`, och att ingen form är bunden till den gamla `foreground` |
| **`orchestrator.js`** | `scripts/penpot/` | Importerar tokens och säger vilket steg som är nästa, fil för fil |
| **`npm run validate`** | `scripts/build/validate-json.mjs` | Att `tokens.json` har båda teman, `foreground.base` och `brand.primary-subtle`, och ingen `foreground` |
| **`tokens-sync.spec.mjs`** | `tests/shared/` | Att färgerna i verktygen stämmer med `tokens.json`. Kända avvikelser står i `knownDrift` |
| **`typography.spec.mjs`** | `tests/shared/` | Att verktygen använder typsnittet i `font.family.base` |

Det som saknas för typografi och läsbarhet beskrivs i [plan-lasbarhet-skill.md](plan-lasbarhet-skill.md).

### A.4 Så granskar du en ändring i Penpot

1. **Markera** det som ändrats i Penpot och skriv en mening om vad som ändrades ([arbetssatt.md](arbetssatt.md) 1.5).
2. **Läs** markeringen: `penpot.selection` och `penpotUtils.shapeStructure(shape, 3)`. Läs annotationen om det är en komponent.
3. **Kontrollera tokenbindningarna**: värden ska komma från tokens (`shape.tokens`), inte vara inskrivna för hand.
4. **Kontrollera färgerna** med `penpot-color-a11y` om någon färg ändrats.
5. **Kör `validate.js`** om tokens har ändrats.
6. **Exportera tokens** (Del B) och kör `npm run validate` och `npm test`.

### A.5 Sådant som bör städas

- `scripts/penpot/import-bundle.js` är gammal: den har fortfarande Source Sans 3 i `roboto-base`. Den bör genereras om från `tokens.json` eller tas bort. `hfa-bowtie/scripts/hfa-ds-migration/README.md` hänvisar till den.
- Importordningen saknar FETA på några ställen (`import-from-json.js`, `import-from-github.js` och Bowtie-README:n). [sync-workflow.md](sync-workflow.md) har den med.

---

## Del B: tokens från Penpot till JavaScript

### B.1 Flödet i dag

```mermaid
flowchart LR
  penpot[Penpot HFA DS] -->|export-to-json.js via MCP| json[tokens.json]
  json -->|npm run build:penpot| payload[import-payload.js]
  payload -->|import-from-json.js via MCP| other[Övriga Penpot-filer]
  json -->|npm run build:css| css[dist/tokens-mode-light.css]
  json -.->|kopieras för hand| tools[Verktygens :root-variabler]
  json -->|tests/lib/tokens.mjs| test[tokens-sync.spec.mjs]
```

1. `export-to-json.js` körs med `execute_code` i HFA DS. Den läser `penpot.library.local.tokens`, bygger ett träd med `$value`, `$type` och `$description` och lägger det i `storage.hfaDsExport`. Därifrån kopieras det till `tokens.json`.
2. `scripts/build/token-utils.mjs` plattar ut trädet (`flattenTokenSet`), byter gamla namn (`foreground` → `foreground.base`) och löser upp alias som `{font.size.sm}` (`resolveAliases`).
3. `tokens-to-css.mjs` skriver CSS-variabler, men bara för färger och bara för ett tema i taget.
4. Verktygen har sina egna kopior av variablerna i `:root`. `tokens-sync.spec.mjs` upptäcker när de skiljer sig från `tokens.json`.

### B.2 Formatet i `tokens.json`

Filen följer syntaxen i W3C Design Tokens Community Group-formatet (DTCG): `$value`, `$type`, `$description`, alias inom `{…}` och grupper som nästlade objekt. Typerna och värdena kommer däremot från Penpot och Tokens Studio, inte från DTCG:

| I `tokens.json` (Penpot) | Exempel | DTCG-typ | DTCG-värde |
|---|---|---|---|
| `color` | `"#18456D"` | `color` | Hex-sträng. I version 2025.10 ett objekt med färgrymd och komponenter |
| `fontSizes` | `"14"` | `dimension` | `{ "value": 14, "unit": "px" }` |
| `borderRadius`, `borderWidth` | `"8"` | `dimension` | `{ "value": 8, "unit": "px" }` |
| `fontFamilies` | `["Open Sans", "Arial", "sans-serif"]` | `fontFamily` | Samma lista |
| `fontWeights` | `"700"` | `fontWeight` | `700` (tal) |
| `number` | `0.5` eller `"3"` | `number` | `0.5` (tal) |
| `typography` | `{ fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, textCase, textDecoration }` | `typography` | `textCase` och `textDecoration` finns inte i DTCG |
| `shadow` | `[{ offsetX: "4", … , inset: false }]` | `shadow` | Mått som `dimension` |
| Saknar `$type` | `$themes`, `$metadata` | – | Penpots egna fält, inte tokens |

Tre saker att känna till:

- **Alias inne i sammansatta värden löses inte upp.** `resolveAliases` löser bara upp hela strängar. I `typography.*` står därför fortfarande `"{font.size.xs}"`, och i `roboto-base` står `["{font.family.base}"]`.
- **Tal är ibland strängar.** `shared_tokens.line_styles.strong` är `"3"` medan `normal` är `1`. Mått saknar enhet.
- **Mappen `dist/` ignoreras av git.** Det som byggs dit följer inte med till verktygsrepona.

### B.3 Metod: tokens som går att använda direkt i JavaScript

Målet är en fil som verktygen kan läsa utan byggsteg och utan nätverk. Den ska fungera från `file://` och i `*_offline.html`.

**Varför inte en ES-modul i verktygen:** Chromium och Firefox blockerar `import` från `file://`. Verktygen laddar redan sina skript som vanliga `<script src="…">`, och `inline-offline.mjs` bäddar in just den formen i offline-filerna. Därför bör filen vara ett vanligt skript som sätter en global variabel.

**1. Normalisera** (ny funktion `normalizeSet` i `token-utils.mjs`):
- Lös upp alias rekursivt, också i listor och objekt.
- Gör om strängar med tal till tal (`"14"` → `14`, `"700"` → `700`).
- Lägg till enhet där CSS behöver en: `fontSizes`, `borderRadius`, `borderWidth` och skuggornas mått får `px`. `lineHeight` förblir ett tal utan enhet.

**2. Generera** (ny `scripts/codegen/tokens-to-js.mjs`, `npm run build:js`) tre filer från samma data:

| Fil | Används av | Innehåll |
|---|---|---|
| `dist/hfa-tokens.js` | Verktygen (`<script src>`) | `window.HFA_TOKENS = Object.freeze({ light: {…}, dark: {…} })` |
| `dist/hfa-tokens.mjs` | Node, tester, skills | `export const light = {…}; export const dark = {…}; export default { light, dark };` |
| `dist/hfa-tokens.css` | Verktygens stilmallar | `:root { … }` för ljust tema och `[data-theme="dark"] { … }` för mörkt, för alla typer, inte bara färg |

Nycklarna i JS är tokennamnen med punkter (`"background.base"`). Det är samma namn som i Penpot och i designprinciperna, så det går att söka på dem. CSS-namnen följer `cssVarName` i dag (`--background-base`).

Exempel på `dist/hfa-tokens.js`:

```js
// AUTO-GENERATED from tokens.json: npm run build:js
window.HFA_TOKENS = Object.freeze({
  light: {
    "background.base": "#EAF0F6",
    "foreground.base": "#0D1117",
    "font.size.sm": "14px",
    "font.weight.bold": 700,
    "typography.small": { fontFamily: "\"Open Sans\", Arial, sans-serif", fontSize: "14px", fontWeight: 400, lineHeight: 1.5 },
    // …
  },
  dark: { /* … */ },
});
```

Användning i ett verktyg, till exempel för att rita i SVG eller canvas, där CSS-variabler inte räcker:

```js
// Temat sitter på <html> i STPA och FETA och på <body> i HTA och Bowtie.
const theme = document.documentElement.dataset.theme || document.body.dataset.theme;
const t = HFA_TOKENS[theme === "dark" ? "dark" : "light"];
ctx.font = `${t["font.weight.regular"]} ${t["font.size.sm"]} ${t["font.family.base"]}`;
```

**3. Få filen till verktygen.** Två alternativ:

- **a) Kopiera in filen** i varje verktygsrepo (`scripts/hfa-tokens.js`) med ett skript i `hfa-ds` (som `npm run sync:ai-panel` gör för AI-panelen) och kontrollera i `npm run check:…` att kopian är aktuell. Detta passar hur AI-panelen redan delas.
- **b) Behåll kopiorna i `:root`** och låt `tokens-sync.spec.mjs` fortsätta jämföra. Lägg bara till JS-filen där ett verktyg behöver värdena i skript.

Rekommendation: **a**, eftersom det tar bort de handskrivna kopiorna som i dag skiljer sig (se `knownDrift`) och använder ett mönster som redan finns.

**4. Testa.**
- `tokens-sync.spec.mjs` jämför `HFA_TOKENS` i sidan med `tokens.json`, i stället för att jämföra variablerna i `:root`.
- `airgapped.spec.mjs` visar redan att verktygen fungerar med bara lokala filer. Den täcker då också `hfa-tokens.js`.
- Ett nytt test i `hfa-ds` kontrollerar att alla alias är upplösta och att alla tal är tal.

**5. Strikt DTCG (valfritt).** Om ett externt verktyg (till exempel Style Dictionary) ska läsa tokens kan `tokens-to-js.mjs` även skriva `dist/tokens.dtcg.json` med typerna i DTCG-kolumnen i B.2. `tokens.json` behålls i Penpots format, eftersom det är det format som importen till Penpot läser.

### B.4 Arbetsflödet efter ändringen

1. Ändra tokens i Penpot HFA DS (eller i `tokens.json`).
2. Kör `export-to-json.js` via MCP och uppdatera `tokens.json`.
3. Kör `npm run build`. Den kör `validate`, `build:penpot`, `build:css` och det nya `build:js`.
4. Kör `penpot-color-a11y` (och typografi-skillen när den finns).
5. Kopiera `hfa-tokens.js` till verktygen (alternativ a) och kör `npm test`.
6. Importera tokens i de övriga Penpot-filerna enligt [sync-workflow.md](sync-workflow.md).
