# Plan: skill för typografi och läsbarhet (`penpot-type-a11y`)

Status: **förslag**, inget är byggt än (2026-12-08).

Den här planen beskriver en skill som gör för typografi och läsbarhet det som [`penpot-color-a11y`](../.claude/skills/penpot-color-a11y/SKILL.md) redan gör för färger. Skillen kontrollerar reglerna i [designprinciper.md](designprinciper.md) kapitel 2 och de delar av WCAG 2.2 som rör läsbarhet. Kontrollen görs på tre ställen: i tokens, i Penpot och i verktygen, i de miljöer där verktygen används.

## 1. Varför

- Verktygen visas på projektor i möten, på bärbara datorer med och utan Open Sans och i tre webbläsare. Användarna har olika syn och olika zoominställningar.
- Reglerna för typografi finns i designprinciperna (2.1–2.4), men ingenting kontrollerar dem automatiskt. Bara typsnittsfamiljen kontrolleras i dag, av `tests/shared/typography.spec.mjs`.
- Inventeringen i 2.5 gjordes för hand 2026-10-26. Vi vet inte hur mycket som har ändrats sedan dess.

## 2. Regler som skillen ska kontrollera

Källa i första hand designprinciperna, i andra hand WCAG 2.2 (kriteriet anges inom parentes).

| # | Regel | Källa | Tokens | Penpot | Verktyg |
|---|---|---|---|---|---|
| T1 | Textstorlek bara från skalan: 12, 14, 16, 20, 24 px (32 px bara i rapporter) | DP 2.3 regel 1–3 | ✓ | ✓ | ✓ |
| T2 | Minsta textstorlek är 12 px, även i diagram (`clamp` i STPA får inte gå under 12) | DP 2.3 regel 2 | ✓ | ✓ | ✓ |
| T3 | Bara vikterna 400 och 700 | DP 2.3 regel 4 | ✓ | ✓ | ✓ |
| T4 | Typsnitt från `font.family.base` eller `font.family.mono`. Mono används bara för kod och JSON | DP 2.2, 2.3 regel 7 | ✓ | ✓ | ✓ (finns delvis) |
| T5 | Ingen kursiv eller understruken text, utom i länkar | DP 2.1 | – | ✓ | ✓ |
| T6 | Versaler bara i korta etiketter, och då med 12 px Bold | DP 2.3 regel 6 | – | ✓ | ✓ |
| T7 | Radavstånd för text i löpande stycken är minst 1,5. Rubriker har minst 1,25 | DP 2.3, (1.4.12) | ✓ | ✓ | ✓ |
| T8 | Textkontrast ≥ 4,5:1, eller ≥ 3:1 för stor text (≥ 24 px, eller ≥ 18,7 px Bold), även på färgade plattor | DP 2.1, (1.4.3) | (färg-skillen) | ✓ | ✓ |
| T9 | Text får inte klippas eller överlappa när storlekar anges i tokens och Arial används i stället för Open Sans | DP 2.2 | – | – | ✓ |
| T10 | Ökat textavstånd (radavstånd 1,5, styckeavstånd 2 × storlek, bokstavsavstånd 0,12 em, ordavstånd 0,16 em) döljer ingen text | (1.4.12) | – | – | ✓ |
| T11 | 200 % zoom och 1280 × 1024 med zoom 400 % (320 CSS px) döljer inga kommandon. Diagram får skrollas i två riktningar | (1.4.4, 1.4.10) | – | – | ✓ |
| T12 | Fokus är synligt med samma indikering som markeringen, och har kontrast ≥ 3:1 mot omgivningen | DP 5.3, (2.4.7, 1.4.11) | – | ✓ | ✓ |

Färgkontrasten mellan tokens fortsätter att kontrolleras av `penpot-color-a11y`. T8 kontrollerar de färgpar som faktiskt förekommer i Penpot och i verktygen, till exempel vit text på en profilröd platta.

## 3. Vad som byggs

```
.claude/skills/penpot-type-a11y/
  SKILL.md                 # regler, motiveringar, arbetsflöde (samma upplägg som penpot-color-a11y)
  check-type.mjs           # kontroll av tokens och av en JSON-lista med textlager från Penpot
  penpot-read-text.js      # execute_code-snutt som läser textlager kompakt
tests/shared/readability.spec.mjs        # T1–T6, T8, T9 i verktygen (Chromium)
tests/shared/readability.cross.spec.mjs  # T10–T12 i Chromium, WebKit och Firefox
```

### 3.1 `check-type.mjs`

- Läser `tokens.json` som standard. Med `--stdin` läser den i stället en lista med textlager från Penpot, i formatet `[{ id, name, path, fontSize, fontWeight, fontFamily, lineHeight, textTransform, textDecoration, fontStyle, fill, bg, typographyToken }]`.
- Kontrollerar T1–T8 och skriver en rad per fynd med PASS eller FAIL, på samma sätt som `check-colors.mjs`. Exit 1 om något faller.
- Återanvänder `scripts/build/token-utils.mjs` och funktionen för kontrast i `check-colors.mjs`. Kontrastfunktionen flyttas till `scripts/lib/color.mjs` så att båda skills använder samma kod.

### 3.2 `penpot-read-text.js`

Snutten körs via Penpot-MCP `execute_code`. Den följer reglerna i CLAUDE.md: läs `penpot.selection` först och ta inga skärmbilder.

- Har användaren markerat något går snutten igenom textlagren under markeringen. Annars går den igenom den aktuella boarden.
- Bakgrund (`bg`) är fyllningen i närmaste förälder som har en ogenomskinlig fyllning.
- Den returnerar bara fälten ovan, så att svaret blir litet. Den returnerar ingen text, bara de första 20 tecknen för att kunna kontrollera T6.

### 3.3 Tester i verktygen

`readability.spec.mjs` öppnar varje verktyg i `tests/lib/tools.mjs`, i ljust och mörkt tema. Den går igenom alla synliga element med text och läser `getComputedStyle`. Den följer mönstret i `tokens-sync.spec.mjs`:

- **`knownDrift`** listar det som avviker i dag, enligt inventeringen i designprinciperna 2.5. En ny avvikelse ger fel, och det gör också en listad avvikelse som har åtgärdats.
- **T9:** en route i Playwright blockerar inte typsnitt, men vi kan tvinga fram Arial med `page.addStyleTag` och kontrollera att `scrollWidth > clientWidth` inte inträffar för knappar, etiketter och kort.
- **T10:** sätter WCAG:s bokmärke för textavstånd som en stilmall och kontrollerar samma sak.
- **T11:** `page.setViewportSize({ width: 320, height: 256 })` respektive zoom 200 % via `deviceScaleFactor` och CSS-zoom. Kontrollerar att titelraden, AI-knappen, Open… och Save går att nå.
- **T12:** tabbar till fem element och kontrollerar att en fokusindikering syns (`outline` eller `box-shadow`), och dess kontrast.

## 4. Arbetsflöde i skillen

1. **Läs** markeringen i Penpot med `penpot-read-text.js`, eller `tokens.json`, eller den verktygsfil som ändras.
2. **Kör** `check-type.mjs` på nuläget och på förslaget.
3. **Föreslå** en ändring med före och efter: element, värde, regel och resultat. Följ avrundningsreglerna i designprinciperna 2.3 (till exempel 13 → 12 för sekundär text och 13 → 14 för primär text).
4. **Skriv** till Penpot, `tokens.json` eller verktyget först när användaren har godkänt ändringen.
5. **Kör** kontrollen igen och `npm test`. Rapportera resultatet som det är.

## 5. Steg och leveranser

| Steg | Leverans | Klart när |
|---|---|---|
| 1 | Flytta kontrastfunktionen till `scripts/lib/color.mjs`. `check-colors.mjs` använder den | `check-colors.mjs` ger samma utskrift som i dag |
| 2 | `check-type.mjs` för tokens (T1–T4, T7) | Körs grönt mot `tokens.json` |
| 3 | `penpot-read-text.js` och `--stdin` i `check-type.mjs` (T1–T8) | Provat mot boarden **Fonter** i HFA DS |
| 4 | `SKILL.md` | Laddas när typografi nämns. Beskrivningen är på svenska som för färg-skillen |
| 5 | `readability.spec.mjs` med `knownDrift` från designprinciperna 2.5 | `npm test` är grönt |
| 6 | `readability.cross.spec.mjs` (T10–T12) | Grönt i tre webbläsare, eller avvikelser listade i `knownDrift` |
| 7 | Uppdatera designprinciperna 2.5 och 2.6 med det som testerna hittar | Tabellerna stämmer med `knownDrift` |

Steg 1–4 är oberoende av verktygsrepona och kan göras först. Steg 5–7 kräver att verktygsrepona finns bredvid `hfa-ds` (`HFA_WORKSPACE`).

## 6. Öppna frågor

1. **Namn:** `penpot-type-a11y` passar ihop med `penpot-color-a11y`. Men skillen gäller även verktygen, så `hfa-readability` kan vara bättre.
2. **Ska T11 (zoom och 320 px) vara krav?** Verktygen är arbetsgränssnitt för stora skärmar. Ett alternativ är att bara kräva 200 % zoom på 1280 px bredd.
3. **Projektor:** färg-skillen kräver 7:1 för `foreground.base`. Ska text på 12 px också kräva 7:1, eftersom liten text tappar mest på projektor?
4. **Designprinciperna 2.6 är inaktuell:** där står att `tokens.json` bara har de äldre typsnittstokens, men den har i dag hela skalan. Avsnittet bör uppdateras.
