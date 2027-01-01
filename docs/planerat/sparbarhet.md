# Planerat: spårbarhet till källmaterialet

Flyttat hit 2027-01-01 från [designprinciper.md](../designprinciper.md) 1.8 och [arkitektur.md](../arkitektur.md) 11. Numreringen är kvar så att hänvisningarna gäller. Inget är byggt.

### 1.8 Spårbarhet till källmaterialet (planerat)

Det som AI-panelen för in i en modell ska gå att spåra tillbaka till källan, till exempel en olycksutredning eller ett kravdokument som klistrats in i panelen. Från ett element i HTA, Bowtie, STPA eller FETA ska man kunna gå till exakt det stycke eller den rad som informationen kom från.

- **Varje ändring bär sina källor.** AI:n anger för varje föreslagen ändring vilket ställe i källan den bygger på, med ett ordagrant citat. Panelen kontrollerar att citatet finns i källan och flaggar eller avvisar förslaget annars.
- **Användaren väljer referensnivå per källa:** *rad* för kravdokument med ett krav per rad (till exempel ERA:s CSM Monitoring och CSM RA) eller *stycke* för löpande text (till exempel olycksutredningar). Panelen frågar när källan läggs in, förvalt enligt projektets standardnivå, och först därefter skickas källan till AI:n. Frågan är en vanlig funktion i panelen, inte ett verktygsanrop till modellen, så den fungerar likadant med alla leverantörer, även lokala modeller.
- **Ett element kan ha många källreferenser**, från flera delar av ett eller flera dokument.
- **AI-föreslaget och verifierat ser olika ut.** Varje källreferens verifieras för sig av användaren. Ett element räknas som verifierat när alla dess referenser är det, och skillnaden syns i diagrammet med form eller symbol, inte bara färg (som i 1.3).
- **Klick på ett element** visar citatet och källan, med en knapp som hoppar till stället i källan. **Markerad text i källan** visar vilka element som bygger på den. I ett projekt gäller det projektets alla analyser, och hubben visar dem samtidigt ([design-hub.md](../design-hub.md)).
- **Samma panel överallt.** Spårbarheten byggs i den delade AI-panelen (`ai-assist.js`, 4.7) och fungerar likadant i alla verktyg och i hubben. Det enda som skiljer är var källorna lagras: i modellfilen när en enskild fil är öppen, och i projektmappens källbibliotek när ett projekt är öppet.

**Beslut (2026-11-18):**

1. **Referensnivån låses när källan används första gången.** Den som vill byta nivå lägger in källan på nytt med den andra nivån. Panelen flyttar då referenserna genom att söka upp citaten.
2. **En ny version av en källa blir en ny källa** som pekar på den den ersätter. Referenser vars citat finns kvar oförändrat flyttas när användaren godkänner det, och de övriga flaggas. Den gamla versionen finns kvar, så att det går att se vad en äldre referens byggde på.
3. **Verifiering sker per källreferens**, inte per element (punkten ovan).

**Öppet:** om ett godkänt förslag (1.3) också verifierar dess källreferenser, eller om verifieringen är ett eget steg. Frågan står öppen tills den har prövats i designen i Penpot.

Inget av detta är byggt eller ritat ännu (2026-11-18); gränssnittet ska skissas i Penpot. Den tekniska lösningen beskrivs i [arkitektur.md](../arkitektur.md), avsnitt 11.

## 11. AI-panelen: spårbarhet till källmaterialet (planerat)

Planerat stöd för att spåra ändringar som AI-panelen gör i en modell tillbaka till källmaterialet. Syftet, gränssnittet och besluten beskrivs i [designprinciperna, avsnitt 1.8](../designprinciper.md). Inget av detta är byggt (2026-11-18).

**Lager och ansvar.** Modellfilerna bär bara lätta referenser; det tunga ligger i panelen och i hubben.

| Lager | Ansvar |
|---|---|
| Modellfil (HTA, Bowtie, STPA, FETA) | Valfritt fält `sources` per element. Ren data som verktyget inte behöver tolka. |
| AI-panelen (`ai-assist.js`) | Kontraktet: AI:n måste returnera källreferenser per ändring, och panelen verifierar citaten mot källtexten. |
| Lagringsadapter | Hämtar och sparar källor. I enkelfilsläge bäddas källorna in i modellfilen; i projektläge ligger de i projektmappens källbibliotek, `kallor.json`. |
| HFA Hub (planerad utbyggnad, [design-hub.md](../design-hub.md)) | Öppnar samma projektmapp och visar flera analyser samtidigt: källorna med markeringar och omvänd uppslagning över projektets alla modeller. |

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

**Två lägen, samma gränssnitt.** I *enkelfilsläge* bäddas källorna in i modellfilen, så att en analys som skickas vidare har sina källor med sig. I *projektläge* är projektet en mapp med analysfiler, och källorna ligger i en egen fil i mappen, `kallor.json`, på samma sätt som Bowties barriärbibliotek `bibliotek.json`. Varje verktyg som öppnar mappen läser källbiblioteket själv; hubben behövs inte för spårbarheten. Projektmappen, de stabila id:na och länkformatet följer reglerna för projekt och länkar mellan analyser, som står i [planerat/projekt-och-lankar.md](projekt-och-lankar.md). Båda lägena följer arkitekturens grundkrav (avsnitt 1): ingen server, och källorna lämnar datorn bara om användaren exporterar dem eller skickar dem till en molnleverantör.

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
