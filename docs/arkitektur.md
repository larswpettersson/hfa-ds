# Arkitektur: HFA-familjen (hfa-ds, hfa-hub, hfa-hta, hfa-bowtie, hfa-stpa, hfa-rbd, hfa-feta)

> **Status:** Samtliga verktyg och deras datamodeller är under utveckling. Filformat och datastrukturer kan ändras utan bakåtkompatibilitet, och verktygen bör därför inte användas för skarpa analyser.

## Liveversioner

| Verktyg | Liveversion | Status |
|---|---|---|
| HFA Hub (startsida) | [larswpettersson.github.io/hfa-hub/](https://larswpettersson.github.io/hfa-hub/) | Körbar; listar verktygen och öppnar dem |
| HTA (Hierarchical Task Analysis + TTA) | [larswpettersson.github.io/hfa-hta/HTA.html](https://larswpettersson.github.io/hfa-hta/HTA.html) · [fristående offlinefil](https://larswpettersson.github.io/hfa-hta/hta_offline.html) | Körbar, under utveckling |
| Bowtie | [larswpettersson.github.io/hfa-bowtie/Bowtie.html](https://larswpettersson.github.io/hfa-bowtie/Bowtie.html) · [fristående offlinefil](https://larswpettersson.github.io/hfa-bowtie/Bowtie_offline.html) | Körbar, under utveckling |
| STPA Workbench | [larswpettersson.github.io/hfa-stpa/workbench/](https://larswpettersson.github.io/hfa-stpa/workbench/) | Körbar, under utveckling; anpassas för kumulativ, AI-stödd analys steg för steg |
| RBD (Reliability Block Diagram) | Ingen liveversion – se [repot hfa-rbd](https://github.com/larswpettersson/hfa-rbd) | Tidigt designstadium, ej körbar |
| FETA (Fault and Event Tree Analysis) | [larswpettersson.github.io/hfa-feta/FETA.html](https://larswpettersson.github.io/hfa-feta/FETA.html) · [fristående offlinefil](https://larswpettersson.github.io/hfa-feta/FETA_offline.html) | Körbar, första version (2026-12-02) |

Liveversionerna publiceras via GitHub Pages. Det är vanliga webbsidor utan server bakom: det man matar in stannar i webbläsaren och lämnar den bara om användaren själv exporterar det (se avsnitt 1).

Visuella designbeslut (typografi, storlekar, typsnittslista) beskrivs i [docs/designprinciper.md](designprinciper.md).

## 1. Grundtanke: körbarhet i isolerade miljöer och sekretess

Arkitekturen och designen utgår från två krav:

1. **Verktygen ska enkelt kunna köras utan att någon programvara behöver installeras, både lokalt i företagsnät och i isolerade miljöer utan internetanslutning (air-gapped).**
2. **De analyser som genomförs ska kunna hållas hemliga.**

Dessa krav styr de tekniska valen i samtliga verktygsrepon:

| Krav | Arkitekturval |
|---|---|
| Ingen installation | Varje verktyg består av en eller några få HTML-filer med vanlig JavaScript och CSS. Inget behöver byggas, installeras eller köras på en server. En modern webbläsare räcker. |
| Fungerar utan nätverk | Sidorna hämtar ingenting från internet (inga skript, typsnitt eller tjänster utifrån) för att grundfunktionerna ska fungera. HTA, Bowtie och FETA finns dessutom som en enda fristående fil (`hta_offline.html`, `Bowtie_offline.html`, `FETA_offline.html`) med inbäddat skript; STPA Workbench är redan en enda fil. Filen kan föras över till en isolerad miljö och öppnas direkt via `file://`. |
| Sekretess | Det finns ingen server och ingen databas. Analysen finns bara i webbläsarens minne och sparas genom att användaren exporterar den till en JSON-fil på den egna datorn. `localStorage` används endast för inställningar (tema, kolumnval, panelbredd m.m.). |
| Sekretess vid AI-stöd | AI-stödet i STPA Workbench är valfritt; editorn, diagrammet och säkerhetstabellerna fungerar utan språkmodell. Väljs en molnleverantör (Claude, Gemini) skickas strukturen till den leverantören, och likaså bilder som bifogas en fråga (planerat, avsnitt 7). För sekretessbelagda analyser ska en modell som körs lokalt användas (Ollama, LM Studio, LocalAI). Då lämnar ingen data datorn eller det egna nätet. Bilder kräver en lokal modell som kan läsa bilder. |

Valet är medvetet. Eftersom verktygen saknar byggsteg och externa paket måste designtokens föras in för hand i varje verktygs CSS (se avsnitt 4), och ingen kod delas mellan verktygen. I gengäld fungerar varje verktyg helt på egen hand, koden är lätt att granska och verktygen kan användas utan hjälp från IT-avdelningen.

## 2. Syfte och struktur

Dokumentet beskriver arkitekturen för sju relaterade repon inom Human Factors Analysis-familjen (HFA):

- **hfa-ds** – Designsystemrepot. Innehåller inga körbara applikationer. Repot är källan till sanning för designtokens (färger, typografi, hörnradier m.m.) och innehåller skript som håller ett centralt designbibliotek i Penpot och verktygens egna Penpot-filer uppdaterade. Här finns också gemensamma automatiska tester (Playwright) som körs mot verktygen i de andra repona. Skripten körs med Node.js och kräver inga andra paket.
- **hfa-hub** – Startsidan för verktygen. En enda fil, `index.html`, som listar verktygen med en mening om vart och ett och öppnar dem, även deras fristående offlinefiler. Länkarna är relativa (`../hfa-hta/HTA.html` och så vidare), så sidan fungerar både på GitHub Pages och från `file://` när repona ligger i mappar bredvid varandra. Sidan har ingen datamodell och sparar bara det valda temat. Designen och den planerade utbyggnaden med projekt och källbibliotek beskrivs i [design-hub.md](design-hub.md).
- **hfa-hta** – Fristående webbverktyg för Hierarchical Task Analysis (HTA) kombinerad med Tabular Task Analysis (TTA) och HEI-fält. Huvudeditorn är `HTA.html` med logiken i `scripts/hta-app.js`. Export till JSON och till CSV (för Excel och SmartArt), ångra/gör om, kortkommandon och hjälpdialog. Datamodellen är version 2.
- **hfa-bowtie** – Fristående webbverktyg för att rita och redigera bowtie-diagram (orsaker → topphändelse → konsekvenser, med förebyggande och återställande barriärer). Logiken finns i `scripts/bowtie-app.js`. Exempeldata utgår från obehörig stoppsignalpassage (OSPA). Utskrift skalar diagrammet till en A4-sida i liggande format. Datamodellen är version 1.
- **hfa-stpa** – Stöd för System-Theoretic Process Analysis (STPA). Kärnan är **STPA Workbench** (`workbench/index.html`), en enfilsapplikation med JSON-editor för styrstrukturen, automatiskt ritat SVG-diagram, tabeller för förluster, faror, osäkra styråtgärder (UCA) och säkerhetskrav samt en analyschatt mot valfri språkmodell. Repot innehåller även `mermaid-stpa`, ett separat Mermaid-diagramtillägg för STPA-styrstrukturer (ett separat TypeScript-paket med eget byggsteg, som workbenchen inte använder).
- **hfa-rbd** – Verktyg för Reliability Block Diagrams (RBD). Befinner sig i ett **tidigt designstadium och är inte körbart**. Nuvarande innehåll är ett gränssnittsskal i tre paneler (bibliotek, arbetsyta, analys) med statiskt exempelinnehåll, `styles/rbd.css` och ett påbörjat `scripts/rbd-app.js`.
- **hfa-feta** – Fristående webbverktyg för orsak-konsekvensdiagram (Fault and Event Tree Analysis): topphändelse, orsakssida som felträd och konsekvenssida med samma grindar, speglade. OCH- och ELLER-grindar, överföringar, symboler enligt IEC 61025, upprepade händelser, länkar till barriärer med statusfärg, minimala snittmängder och valfri kvantifiering. Logiken finns i `scripts/feta-app.js`. Kravunderlag: [kravunderlag-feta.md](kravunderlag-feta.md); design: [design-feta.md](design-feta.md). Datamodellen är version 1.

Det gemensamma syftet är att stödja säkerhets- och human factors-analys genom separata, fokuserade editorer i webbläsaren, medan den visuella enhetligheten (färger, typsnitt, komponenternas utseende) upprätthålls via ett gemensamt designsystem i Penpot med `hfa-ds` som källa.

**Viktigt:** Verktygen **delar ingen kod** med varandra (inga npm-paket, inga gemensamma JavaScript-filer, inga anrop mellan verktygen). Det som håller ihop dem är:

1. Penpot som gemensamt designverktyg – `hfa-ds` äger designtokens och för över dem till varje verktygs Penpot-fil med MCP-skript.
2. Handskrivna CSS-variabler i varje verktygs HTML-fil, som ska ha samma värden som `hfa-ds/tokens.json`.
3. Testerna i `hfa-ds` – de öppnar verktygens HTML-filer och kontrollerar att sidorna laddas utan fel och att färgerna stämmer med `tokens.json`. Testerna påverkar inte hur verktygen fungerar.

## 3. Status per verktyg

| Verktyg | Startfil | Offlinefil | Datamodell | Hur data sparas | Status |
|---|---|---|---|---|---|
| HFA Hub | `index.html` | – (startfilen är redan en enda fil) | – | – | Körbar |
| HTA | `HTA.html` (+ äldre `hta-editor2.html`, `hta-editor.html`) | `hta_offline.html` | JSON v2 (HTA-träd + `ttaRecords`) | JSON-export/import, CSV-export | Körbar, under utveckling |
| Bowtie | `Bowtie.html` | `Bowtie_offline.html` | JSON v1 | JSON-export/import, utskrift | Körbar, under utveckling |
| STPA Workbench | `workbench/index.html` (+ `ai-assist.js`) | `workbench/stpa_offline.html` | JSON (förluster, faror, krav, UCA, styrstruktur, aktuatorer, sensorer) | JSON-export/import, export av chatten som Markdown | Körbar, under utveckling; omställning till kumulativ analys pågår |
| RBD | `RBD.html` | – | Utkast | – | Tidigt designstadium, ej körbar |
| FETA | `FETA.html` | `FETA_offline.html` | JSON v1 (topphändelse, konsekvenser, `events`) | JSON-export/import | Körbar, första version |

Samtliga datamodeller är under utveckling. Exporterade filer kan behöva konverteras eller göras om när modellerna ändras.

## 4. Komponentdiagram – kommunikation mellan repon

```mermaid
flowchart TB
    subgraph DS["hfa-ds (designsystem)"]
        tokens["tokens.json<br/>(källa till sanning)"]
        buildScripts["scripts/build/*<br/>validate → embed → tokens-to-css"]
        penpotScripts["scripts/penpot/*<br/>export/import/validate (MCP)"]
        dist["dist/<br/>genererad CSS"]
        tests["tests/ (Playwright)<br/>laddning + tokenkontroll"]
        tokens --> buildScripts --> dist
        tokens --> penpotScripts
        tokens --> tests
    end

    subgraph Penpot["Penpot (gemensamt designverktyg)"]
        masterLib["HFA DS<br/>gemensamt bibliotek"]
        bowtieFile["Bowtie<br/>Penpot-fil"]
        htaFile["HTA<br/>Penpot-fil"]
        stpaFile["STPA<br/>Penpot-fil"]
        rbdFile["RBD<br/>Penpot-fil"]
    end

    subgraph HTA["hfa-hta (app)"]
        htaHtml["HTA.html / hta_offline.html"]
        htaApp["scripts/hta-app.js<br/>data i minnet"]
        htaData["data/ + fixtures/<br/>JSON (HTA/TTA)"]
        htaHtml --> htaApp --> htaData
    end

    subgraph Bowtie["hfa-bowtie (app)"]
        bowtieHtml["Bowtie.html / Bowtie_offline.html"]
        bowtieApp["scripts/bowtie-app.js<br/>data i minnet"]
        bowtieData["data/ + fixtures/<br/>JSON (bowtie-diagram)"]
        bowtieHtml --> bowtieApp --> bowtieData
    end

    subgraph STPA["hfa-stpa (app)"]
        wb["workbench/index.html<br/>enfilsapplikation"]
        llm["Språkmodell (valfri)<br/>lokal eller moln"]
        wb -. "endast vid AI-stöd" .-> llm
    end

    subgraph HUB["hfa-hub (startsida)"]
        hubHtml["index.html<br/>startsida"]
    end

    subgraph RBD["hfa-rbd (designstadium)"]
        rbdHtml["RBD.html + styles/rbd.css<br/>(ej körbar)"]
    end

    penpotScripts -- "skickar tokens (MCP execute_code)" --> masterLib
    masterLib -- "publiceras som<br/>komponentbibliotek" --> bowtieFile
    masterLib -- "publiceras som<br/>komponentbibliotek" --> htaFile
    masterLib -- "publiceras som<br/>komponentbibliotek" --> stpaFile
    masterLib -- "publiceras som<br/>komponentbibliotek" --> rbdFile

    bowtieFile -. "manuell översättning till<br/>CSS-variabler" .-> bowtieHtml
    htaFile -. "manuell översättning till<br/>CSS-variabler" .-> htaHtml
    stpaFile -. "manuell översättning till<br/>CSS-variabler" .-> wb
    rbdFile -. "manuell översättning till<br/>CSS-variabler" .-> rbdHtml

    dist -. "referens vid manuell<br/>uppdatering av CSS-variabler" .-> bowtieHtml
    dist -. "referens vid manuell<br/>uppdatering av CSS-variabler" .-> htaHtml

    tests -. "öppnar via file://" .-> htaHtml
    tests -. "öppnar via file://" .-> bowtieHtml
    tests -. "öppnar via file://" .-> wb
    tests -. "öppnar via file://" .-> rbdHtml
    tests -. "öppnar via file://" .-> hubHtml

    hubHtml -. "länkar till" .-> htaHtml
    hubHtml -. "länkar till" .-> bowtieHtml
    hubHtml -. "länkar till" .-> wb
```

**Kommentarer till diagrammet:**

- `hfa-ds` är det enda repot med byggsteg (kontroll av tokens → paketering för Penpot → generering av CSS) och det enda som skickar ändringar till Penpot via MCP.
- Penpot är mittpunkten: tokens kommer in från `hfa-ds` och delas sedan ut som ett komponentbibliotek till varje verktygs Penpot-fil (Bowtie, HTA, STPA, RBD, FETA).
- `hfa-hta`, `hfa-bowtie`, `hfa-feta` och STPA Workbench är uppbyggda på samma sätt: en HTML-sida, JavaScript som håller all data i minnet och import/export av JSON-filer för att spara arbetet (ingen server, ingen databas).
- Streckade linjer visar steg som görs för hand eller som inte behövs när verktyget används (design → kod, test → verktyg, valfritt AI-anrop). Heldragna linjer visar steg som sköts av skript.

## 5. Sekvensdiagram – så förs en ändrad token ut från hfa-ds till ett verktyg

Detta är designsystemets viktigaste flöde: en designer eller utvecklare ändrar en designtoken i `hfa-ds` och för ut ändringen till ett verktyg (här `hfa-bowtie`).

```mermaid
sequenceDiagram
    actor Dev as Utvecklare/designer
    participant Tokens as hfa-ds/tokens.json
    participant Build as hfa-ds byggskript
    participant MCP as Penpot MCP (execute_code)
    participant Master as Penpot: HFA DS gemensamt bibliotek
    participant AppFile as Penpot: Bowtie-fil
    participant Repo as hfa-bowtie (Bowtie.html)
    participant Test as hfa-ds testsvit

    Dev->>Tokens: Redigerar token (t.ex. färg, radie)
    Dev->>Build: npm run build
    Build->>Build: validate-json.mjs (kontrollerar filens format)
    Build->>Build: embed-for-penpot.mjs (paketerar tokens för Penpot)
    Build->>Build: tokens-to-css.mjs (genererar CSS-variabler)
    Build-->>Dev: dist/ uppdaterad + generated/import-payload.js

    Dev->>MCP: Kör import-bundle.js via execute_code
    MCP->>Master: Skriver nya tokens till gemensamma biblioteket
    Dev->>MCP: Kör validate.js
    MCP-->>Dev: Bekräftar att Penpot och tokens.json stämmer överens

    Master->>AppFile: Publicerat bibliotek uppdaterar<br/>komponenterna i Bowtie-filen
    Dev->>AppFile: Verifierar visuellt i Penpot

    Dev->>Repo: Uppdaterar CSS-variablerna manuellt<br/>i Bowtie.html och Bowtie_offline.html
    Dev->>Test: npm test
    Test->>Repo: Öppnar sidan via file:// och jämför färger med tokens.json
    Test-->>Dev: Godkänt, eller en skillnad som ska rättas
```

**Kommentar:** Eftersom verktygen saknar byggsteg och externa paket görs kodändringen för hand. Det är ett medvetet val för att uppfylla kraven i avsnitt 1, inte något som saknas. Testerna upptäcker om färgerna i ett verktyg skiljer sig från `tokens.json`; kända skillnader listas i `knownDrift` i `tests/shared/tokens-sync.spec.mjs`.

## 6. STPA – kumulativ analys med AI-stöd steg för steg

STPA Workbench anpassas för att genomföra analysen **kumulativt**, där varje steg i STPA bygger vidare på resultatet från föregående steg och AI stöttar analytikern i ett steg i taget. Analytikern behåller kontrollen: AI föreslår, analytikern granskar och beslutar vad som förs in i analysen.

Grundprinciperna i nuvarande version:

- **En gemensam modell:** Hela analysen (förluster, faror, säkerhetskrav, styrstruktur, UCA) finns i en och samma JSON-struktur, som editorn, diagrammet och tabellerna visar. Varje steg lägger till eller förfinar delar av samma modell.
- **AI föreslår bara ändringarna:** Språkmodellen ombeds svara med enbart det som ska läggas till, ändras eller tas bort (en så kallad patch). Ändringen förs in först när analytikern trycker på **Apply to editor**, och den kan ångras.
- **Fråga om en del av strukturen:** Analytikern kan markera element i diagrammet så att frågan gäller just dem. Hela strukturen skickas ändå med som bakgrund.
- **Varje fråga står för sig:** Som standard skickas varje fråga med strukturen och markeringen, men utan den tidigare chatten. Då bygger varje svar på hur analysen ser ut just nu och inte på ett långt samtal, vilket gör det lättare att följa hur analysen har vuxit fram.
- **Färdiga frågor för olika moment:** identifiera UCA, förlustscenarier, fördröjning i återkopplingen, brister i styrenheternas processmodeller, förslag på ändrad styrstruktur och säkerhetskrav.

```mermaid
sequenceDiagram
    actor An as Analytiker
    participant WB as STPA Workbench (webbläsare)
    participant LLM as Språkmodell (helst lokal)

    loop Ett STPA-steg i taget
        An->>WB: Väljer steg eller färdig fråga, och markerar ev. element
        WB->>LLM: Instruktioner + aktuell struktur + markering
        LLM-->>WB: Förslag på ändringar
        WB-->>An: Visar förslaget
        An->>WB: Granskar och tillämpar (eller avvisar)
        WB->>WB: Validerar, ritar om diagram och tabeller
    end
    An->>WB: Exporterar analysen lokalt
```

Omställningen till ett fullt stegvis arbetsflöde pågår, och datamodellen kommer att förändras i takt med den.

## 7. AI-stöd: bilder i frågan (planerat)

Planerat stöd för att skicka med en bild eller ett skärmklipp i en fråga till språkmodellen. Syftet och gränserna beskrivs i [designprinciperna, avsnitt 1.6](designprinciper.md). Inget av detta är byggt (2026-11-03); AI-panelen beskrivs i avsnitt 10.

**I webbläsaren.** Bilden kommer in genom att klistras in (`paste`-händelsen, `clipboardData`), dras in (`drop`) eller väljas med en filknapp. Den skalas ned med `<canvas>` med bibehållna proportioner till den storlek som är inställd (se nedan) och görs om till base64. Inget bibliotek behövs, och offlinefilerna fortsätter att fungera; bara själva AI-anropet kräver nätverk, som tidigare. En fråga består då av text och noll eller flera bilder, och varje leverantör översätter det till sitt format:

| Leverantör | Format för bilden |
|---|---|
| Claude | Innehållsblock `{type: "image", source: {type: "base64", media_type, data}}` före textblocket. PNG, JPEG, GIF eller WebP. |
| Gemini | `parts: [{inline_data: {mime_type, data}}, {text}]`. Inbäddade bilder är begränsade till cirka 20 MB per anrop. |
| Hugging Face och lokala OpenAI-kompatibla servrar (LM Studio, LiteLLM) | `{type: "image_url", image_url: {url: "data:image/png;base64,…"}}` i meddelandets innehåll |
| Ollama (`/api/chat`, `/api/generate`) | `images: ["<base64>"]` på meddelandet, utan `data:`-prefix |

**Beslut:**

- **Bildstorlek: standard efter Gemma 4, högre i Settings.** Gränsen anges som yta i megapixel, eftersom modellerna räknar så. Standard är **0,65 megapixel**, vilket motsvarar Gemma 4:s standardbudget på 280 bildtoken (patchar på 16 px, sammanslagna 3 × 3); en större bild skalas ändå ned till den storleken av en server med standardinställning. Under **Settings** kan användaren välja ett högre värde när detaljer behövs, till exempel handskrift på en whiteboard:

  | Värde | Motsvarar |
  |---|---|
  | 0,65 MP (standard) | Gemma 4, standardbudget 280 bildtoken. Ungefär 1 070 × 600 px i 16:9. |
  | 2,6 MP | Gemma 4, högsta budget 1 120 bildtoken, om servern är inställd på det |
  | 3,75 MP | Claude från Opus 4.7, Sonnet 5 och senare: högst 2 576 px på längsta sidan |

  Längsta sidan begränsas alltid till 2 576 px, eftersom ingen av modellerna har nytta av mer. Ett högre värde ger fler bildtoken och högre kostnad per fråga.
- **Bilder sparas inte.** Inte i `localStorage`, inte i analysens JSON och inte i Markdown-exporten, som bara noterar att en bild bifogades.
- **Bilder skickas inte om.** När tidigare frågor skickas med ersätts äldre bilder med en platshållare.
- **Modell utan bildstöd.** Ett textmodellsfel förklaras i panelen, och bilagan kan inte väljas där det går att avgöra i förväg.
- **Sekretess.** Bilden går samma väg som strukturen (avsnitt 1): till molnleverantören om en sådan valts, annars stannar den i det egna nätet med en lokal modell som kan läsa bilder.

## 8. HTA: anpassningsbara TTA-kolumner och AI-stödet (planerat)

Syftet beskrivs i [designprinciperna, avsnitt 1.7](designprinciper.md). Inget av detta är byggt (2026-11-03).

**Utgångsläge.** Grenen `stpa-input` i hfa-hta låter analysfilen ange kolumnerna i `meta.columns`: `id`, `label`, `type` (`text`, `list` eller `select`), `options`, `visible` och `order`. Inbyggda kolumner kan döpas om, och andra id blir egna textkolumner som sparas på varje TTA-rad. I verktyget kan kolumner bara visas och döljas. AI-panelen på grenen `claude/ai-assistant` har de sex inbyggda HEI-fälten och deras betydelse fasta i systemprompten, ser inte egna kolumner och raderar dem när ett förslag tillämpas (`replaceState` anropar `normalizeTtaRecords` utan kolumnlistan).

**Datamodell.** Varje kolumn i `meta.columns` får ett fält `description`:

```json
{ "id": "hazards", "label": "Hazards (H)", "type": "list",
  "description": "Hazard ids from the STPA analysis that the UCA can lead to, e.g. H1, H3." }
```

**Ändringar:**

| Del | Ändring |
|---|---|
| `hta-app.js`: rubriker och kolumner | Redigering enligt designprinciperna, avsnitt 1.7. En ny kolumn får ett id som skapas från etiketten. Ändringar av kolumner går via `commit`, så att de hamnar i ångra-historiken och sparas i `meta.columns` vid export. |
| `hta-app.js`: kolumnmodell | Inga inbyggda kolumner: `meta.columns` används som filen anger, och bara `taskStep` läggs till om den saknas. HEI-kolumnerna är standard för en ny analys och för filer utan `meta.columns`. Varje kolumn har `type` (`text`, `list` eller `select` med `options`); en HEI-kolumn utan egen typ får HEI-typen, så äldre filer fungerar som förut. TTA-raderna behåller alla sina fält vid import, och list-kolumner sparas som listor. |
| `hta-ai.js`: systemprompt | Delas i en del som inte beror på metoden (HTA, skribentrollen, patchformatet) och en kolumndel som byggs från `meta.columns` med etikett, beskrivning, typ och alternativ. |
| `hta-ai.js`: kontext och patch | AI:n får alla synliga kolumner och deras värden, även egna. En patch kontrolleras mot kolumnerna: okända fält avvisas, och för `select` måste värdet vara ett av alternativen. |
| `hta-app.js`: `replaceState` | Skickar med kolumnlistan till `normalizeTtaRecords`, så att egna kolumner inte raderas. |
| `data/`: mallar | Mallar som JSON, till exempel HEI (HRA) och Underlag till STPA. En mall fyller i `meta.columns` och kolumnernas beskrivningar. |

**Ordning:**

1. Merga `stpa-input` till `main` i hfa-hta.
2. Fältet `description` och redigering av rubriker och kolumner.
3. AI-adaptern läser kolumnerna, och `replaceState` rättas.
4. Mallar.

**AI:n ändrar kolumnerna (byggt 2026-12-18).** En patch kan ha `"columns"`, som tillämpas före raderna så att samma patch kan fylla en ny kolumn. Varje post anger en kolumn med sitt fältnamn `id`: en befintlig kolumn får nya `label`, `description`, `type` (`text`, `list`, `select`), `options`, `visible` och `position` (0-baserad plats bland kolumnerna, *Task Step* står alltid först); en ny kolumn behöver `label` och får ett fältnamn i camelCase; `{"id": …, "remove": true}`, eller fältnamnet i `remove`, tar bort kolumnen och dess värden. Ett typbyte konverterar värdena (lista ↔ text med kommatecken) och tömmer värden som inte är ett av alternativen. `replaceState` tar emot `meta.columns` när de anges. Prompten beskriver detta med ett exempel byggt från analysen, och snabbvalet *Suggest columns* ber om förslag. En vy med Före/Efter/Skillnad för kolumnändringar (designprinciperna, 1.3) kommer senare.

## 9. Test och kvalitetssäkring

- **Gemensamma tester i hfa-ds:** `npm test` kör automatiska tester (Playwright) mot verktygen i de andra repona (sökvägen kan ändras med `HFA_WORKSPACE`). Sidorna öppnas direkt som filer (`file://`), utan webbserver, på samma sätt som när verktygen används i en isolerad miljö. Testerna i `tests/shared/` körs mot alla verktyg i `tests/lib/tools.mjs` och kontrollerar att sidan laddas utan fel och att färgerna stämmer med `tokens.json`. Tester för ett enskilt verktyg ligger i `tests/<verktyg>/` (i dag finns sådana för STPA: markering, frågor om en del av strukturen, omvandling till aktuator/sensor och patchar). På GitHub kör arbetsflödet `test-tools.yml` testerna med alla repon hämtade bredvid varandra.
- **Snabbtester per verktyg:** `hfa-hta` och `hfa-bowtie` har enkla tester i Python (`scripts/*-smoke-test.py`) som kontrollerar att grundfunktionerna fungerar.
- **Kontroll av tokens:** arbetsflödet `validate-tokens.yml` kontrollerar att `tokens.json` i `hfa-ds` har rätt format.

## 10. AI-panelen: en gemensam komponent med verktygsspecifik konfiguration

AI-panelen finns i en enda fil, `ai-assist.js`, och används av HTA, Bowtie, STPA Workbench och FETA. Panelen sköter allt som ska vara lika i alla verktyg: leverantörerna (Claude, Gemini, Hugging Face och lokal modell), modellvalet, strömning av svar, Markdown-visning, indragbara svar, export till Markdown, ikonknappen som visar och döljer panelen (designprincip 4.7), Enter-regeln (4.6) och läget utan leverantör.

**Originalet ligger i hfa-ds**, i `scripts/ai-panel/ai-assist.js`. Varje verktyg har en kopia: `hfa-hta/scripts/ai-assist.js`, `hfa-bowtie/scripts/ai-assist.js`, `hfa-stpa/workbench/ai-assist.js` och `hfa-feta/scripts/ai-assist.js`. Kopiorna ändras aldrig för hand. Ändringar görs i originalet, och `npm run sync:ai-panel` i hfa-ds kopierar filen till verktygen (`npm run check:ai-panel` jämför bara). Testet `tests/shared/ai-panel-copies.spec.mjs` misslyckas om en kopia skiljer sig från originalet. Ett nytt verktyg läggs till i listan `TARGETS` i `scripts/ai-panel/sync.mjs`.

**Det som skiljer verktygen åt är konfiguration, inte kod.** Varje verktyg monterar panelen med `HFAAssist.mount({…})` när det byggs upp, och där anges:

- `systemPrompt`: standardvärdet för systemprompten. Det är den text som visas längst ned i *Settings…*. Användaren kan ändra den för det verktyget och återställa den till verktygets standardvärde. Den sparas per verktyg (`id` ger nyckelprefix), så HTA, Bowtie och STPA har var sin prompt även om leverantörsinställningarna delas.
- `schemaPrompt`: text som läggs efter systemprompten och som beskriver verktygets datamodell och hur ändringsförslag (patchar) ska se ut. Den kan vara en funktion som byggs för varje fråga. Den ligger utanför den redigerbara prompten, så sparade egna prompter får del av schemaändringar.
- `title`, `subject` (ämnet i frågefältets hjälptext), `welcome`, `quickActions` och `exportName`.
- `getContext` (analysen som skickas med varje fråga, med `contextLabel` som rubrik) och `getScope` (markeringen).
- `inspect`, `apply`, `snapshot` och `restore`: vilka JSON-block i ett svar som går att tillämpa, hur de tillämpas och hur de ångras.
- `content`: verktygets appyta under titelraden. Panelen börjar i höjd med dess överkant och elementet krymper medan panelen är öppen; verktyget sätter `--ai-right` och `--ai-bottom` på `body` till sina egna marginaler, så att panelen blir ett kort med samma marginaler som de andra panelerna. Ikonknappen ligger i appytans övre högra hörn medan panelen är dold.

Ett kommande verktyg får alltså samma panel genom att ladda `ai-assist.js` och anropa `mount` med sin egen konfiguration. Leverantörsinställningarna (nycklar, modeller, adress) delas av verktygen under `hfa-ai:providers` när de körs från samma ursprung.

**URL och nyckel i länken.** Panelen läser `url` och `nyckel` ur adressen när verktyget öppnas: `https://<konto>.github.io/hfa-hta/HTA.html?url=https://<litellm-värd>/v1&nyckel=<nyckel>` ställer in den lokala leverantören (OpenAI-kompatibel, t.ex. LiteLLM) och gör den aktiv. `+nyckel=` i stället för `&nyckel=` fungerar också, liksom `#` i stället för `?`; med `#` skickas värdena aldrig till webbservern. Värdena sparas som om de skrivits in under *Settings…* (under `hfa-ai:providers`, och nyckeln bara om *Remember API keys* är ikryssad) och tas direkt bort ur adressfältet. En ny URL måste godkännas i en dialog, eftersom nyckel och analys skickas dit. Panelens utformning ändras inte. Länken innehåller nyckeln och ska hanteras som ett lösenord. Testet är `tests/shared/ai-panel-link.spec.mjs`. fragebatteri-rag har en egen kopia av panelen som får gå isär från den här och synkas inte.

**JSON från små modeller.** Mindre lokala modeller, till exempel Gemma, skriver ofta JSON med kommentarer, ett avslutande kommatecken, typografiska citattecken eller ett kodstaket med indrag eller versaler (```` ```JSON ````). Panelen läser därför ett block märkt `json` (`jsonc`, `json5`) eller ett omärkt block som innehåller ett objekt, och tolkar det med `HFAAssist.parseLooseJson`: först vanlig `JSON.parse`, och bara om den misslyckas tas kommentarer och avslutande kommatecken bort utanför strängar, `“ ”` som avgränsar en sträng blir `"`, och till sist prövas det yttersta `{…}`. Typografiska citattecken inne i en sträng som avgränsas av `"` är text och behålls. Bara om texten inte går att tolka så blir varje `“ ”` till `"`, för en sträng som börjar med det ena slaget av citattecken och slutar med det andra. Det som sedan tillämpas kontrolleras som förut av verktygets `apply`. Verktygets `schemaPrompt` bör av samma skäl ge **kompletta, giltiga JSON-exempel byggda från den aktuella analysen**, utan platshållare som `…`, och skriva ut JSON-reglerna (se HTA, `HTA-AI-JSON-1`).

**Offlinefiler.** Verktygen ska fortfarande kunna användas som en enda fil. `npm run build:offline -- <verktyg.html> <utfil.html>` (skriptet `scripts/build/inline-offline.mjs`) lägger in varje `<script src="…"></script>` som står på en egen rad. HTA, Bowtie och FETA har sina offlinefiler (`hta_offline.html`, `Bowtie_offline.html`, `FETA_offline.html`) byggda så, och STPA har `workbench/stpa_offline.html`. Starta om bygget när `ai-assist.js` eller verktygets HTML ändras.

STPA Workbench har inget eget leverantörs- eller MCP-lager längre; det togs bort när verktyget gick över till den gemensamma panelen.

## 11. AI-panelen: spårbarhet till källmaterialet (planerat)

Planerat stöd för att spåra ändringar som AI-panelen gör i en modell tillbaka till källmaterialet. Syftet, gränssnittet och besluten beskrivs i [designprinciperna, avsnitt 1.8](designprinciper.md). Inget av detta är byggt (2026-11-18).

**Lager och ansvar.** Modellfilerna bär bara lätta referenser; det tunga ligger i panelen och i hubben.

| Lager | Ansvar |
|---|---|
| Modellfil (HTA, Bowtie, STPA, FETA) | Valfritt fält `sources` per element. Ren data som verktyget inte behöver tolka. |
| AI-panelen (`ai-assist.js`) | Kontraktet: AI:n måste returnera källreferenser per ändring, och panelen verifierar citaten mot källtexten. |
| Lagringsadapter | Hämtar och sparar källor. I enkelfilsläge bäddas källorna in i modellfilen; i projektläge ligger de i projektmappens källbibliotek, `kallor.json`. |
| HFA Hub (planerad utbyggnad, [design-hub.md](design-hub.md)) | Öppnar samma projektmapp och visar flera analyser samtidigt: källorna med markeringar och omvänd uppslagning över projektets alla modeller. |

**Källa.**

```json
{
  "uid": "9c41f2d0-5b1e-4c7a-8f3e-2d6a1b7c0e55",
  "title": "Olycksutredning X, slutrapport",
  "hash": "sha256:...",
  "origin": "chat-paste | file",
  "granularity": "line | paragraph",
  "replaces": "1e8b7a64-0f2d-4b39-a1c5-7e9d3c2f6b18",
  "segments": [
    { "id": "s-0042", "label": "Kap 3.2, s. 14", "text": "..." }
  ]
}
```

- `uid` är källans stabila id, ett UUID som för andra element i ett projekt. Segmentens id gäller inom källan.
- `hash` visar att källan inte har ändrats i efterhand.
- `segments` är rader eller stycken beroende på `granularity`, och ger stabila id:n att peka på. `granularity` låses när källan används första gången (1.8, beslut 1).
- `replaces` (valfritt) pekar på den källa som en ny version ersätter (1.8, beslut 2). Den gamla källan ligger kvar.

**Källreferens i ett modellelement.**

```json
"sources": [
  {
    "sourceId": "9c41f2d0-5b1e-4c7a-8f3e-2d6a1b7c0e55",
    "segmentId": "s-0042",
    "quote": "exakt citat",
    "prefix": "lite text före",
    "suffix": "lite text efter",
    "status": "ai-suggested | verified"
  }
]
```

Citatet med `prefix` och `suffix` följer idén med *text quote selector* i W3C Web Annotation, så att ankaret håller även om källan formateras om. Samma citatsökning används när en källa läggs in på nytt med en annan nivå eller i en ny version: referensen flyttas till det segment där citatet hittas, och en referens vars citat inte hittas flaggas. `status` finns per referens, eftersom verifieringen sker per referens (1.8, beslut 3); ett elements status räknas fram ur dess referenser och sparas inte.

**Startnivå.** Första versionen kan nöja sig med `sourceTitle` och `quote` i elementet, utan segment och utan hubb. Den uppgraderas senare utan att äldre filer går sönder.

**Lagringsgränssnitt.** Panelen talar bara med det här gränssnittet:

| Funktion | Gör |
|---|---|
| `getSource(id)` | Hämtar en källa med dess segment. |
| `addSource(text, title, granularity)` | Sparar en ny källa, delar upp den i segment och returnerar id. |
| `findQuote(sourceId, quote)` | Kontrollerar att citatet finns och returnerar segmentet. |
| `elementsUsing(sourceId, segmentId)` | Omvänd uppslagning. I projektläge över alla analyser i mappen, i enkelfilsläge bara i den öppna modellen. |

**Två lägen, samma gränssnitt.** I *enkelfilsläge* bäddas källorna in i modellfilen, så att en analys som skickas vidare har sina källor med sig. I *projektläge* är projektet en mapp med analysfiler, och källorna ligger i en egen fil i mappen, `kallor.json`, på samma sätt som Bowties barriärbibliotek `bibliotek.json`. Varje verktyg som öppnar mappen läser källbiblioteket själv; hubben behövs inte för spårbarheten. Projektmappen, de stabila id:na och länkformatet följer reglerna för projekt och länkar mellan analyser, som kommer som designprinciperna kapitel 6 tillsammans med Bowties projektläge. Båda lägena följer arkitekturens grundkrav (avsnitt 1): ingen server, och källorna lämnar datorn bara om användaren exporterar dem eller skickar dem till en molnleverantör.

`kallor.json`:

```json
{
  "defaultGranularity": "paragraph",
  "sources": [ { "uid": "9c41f2d0-5b1e-4c7a-8f3e-2d6a1b7c0e55", "title": "Olycksutredning X, slutrapport", "...": "..." } ]
}
```

`defaultGranularity` är projektets standardnivå för nya källor. Filen skrivs bara om när en källa läggs till eller ändras, och nya källor läggs sist.

**Flöde när en källa läggs in:**

1. Panelen frågar om källan ska refereras per rad eller per stycke, förvalt enligt projektets standard (`defaultGranularity`; i enkelfilsläge *stycke*).
2. Användaren bekräftar, och svaret sparas som `granularity` på källan.
3. Först därefter skickas källan till AI:n.

**AI-kontrakt.** Varje ändring som AI:n föreslår returneras som en händelse:

```json
{
  "op": "add | update | delete",
  "elementId": "barrier-12",
  "change": { },
  "sources": [ { "sourceId": "9c41f2d0-5b1e-4c7a-8f3e-2d6a1b7c0e55", "segmentId": "s-0042", "quote": "..." } ],
  "chatTurn": "turn-18"
}
```

Panelen avvisar eller flaggar ändringar vars citat inte hittas i källan. Händelserna kan också ge underlag till ett sammanfattande meddelande för ändringen. Modellen följer löst W3C PROV: entitet (element, källa), aktivitet (chattur) och agent (AI:n eller människan). Kontraktet beskrivs i verktygets `schemaPrompt` (avsnitt 10), så det gäller alla leverantörer.

Ändringen visas och godkänns som andra AI-förslag (designprinciperna 1.3); källreferenserna följer med som `ai-suggested`.
