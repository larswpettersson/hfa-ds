# Planerat: projekt och länkar mellan analyser

Reglerna som ska vara lika i alla verktyg. Tidigare kapitel 6 i [designprinciper.md](../designprinciper.md); numreringen är kvar så att hänvisningar som *6.3* fortfarande gäller. Det som är eget för Bowtie står i [lankar-bowtie.md](lankar-bowtie.md).

Kraven är dokumenterade 2026-11-14. Inget är ritat eller byggt. Enligt [arbetssatt.md](../arbetssatt.md) ritas de i Penpot innan någon kod skrivs. Bowtie är första verktyget ([lankar-bowtie.md](lankar-bowtie.md)). Det här kapitlet innehåller det som ska vara lika i alla verktyg, så att HTA och STPA senare kan länka till Bowtie-element utan att formatet ändras. Ett exempel på det: en kolumn med barriärer i HTA som pekar på barriärer i Bowtie.

### 6.1 Projektläge: en mapp i stället för en fil

Ett **projekt** är en mapp med analysfiler (JSON). Verktyget läser hela mappen och har alla analyser i minnet, men visar en analys i taget.

- **Edge och Chrome** använder File System Access API (`showDirectoryPicker`). Verktyget läser mappen och sparar ändrade filer direkt i den.
- **Safari och Firefox** läser mappen med `<input type="file" webkitdirectory>`. Ändrade filer sparas genom nedladdning, en fil i taget eller hela projektet som en zip-fil.
- **Vägen väljs efter vad webbläsaren kan**, inte efter dess namn. Nekar webbläsaren eller arbetsplatsens policy mappåtkomst används nedladdningsvägen.
- **Enkelfilsläget finns kvar.** *Open…* och *Save* (4.4) fungerar som i dag, och en fil från ett projekt går att öppna ensam. Länkar som pekar utanför filen visas då som brutna (6.3).
- **Bara ändrade filer skrivs.** En fil som användaren inte har ändrat skrivs inte om, så att den inte ger en diff i git.
- **Byte av analys inom projektet frågar inte om osparade ändringar.** Alla analyser finns kvar i minnet med sina ändringar. Verktyget visar vilka filer som är ändrade, och frågan ställs först när projektet stängs eller ersätts.
- **Källbiblioteket** (`kallor.json`, 1.8) ligger i samma mapp ([design-hub.md](../design-hub.md), avsnitt 3).
- **Filer som verktyget inte känner igen lämnas orörda.** En fil som inte går att läsa hindrar inte att resten av projektet öppnas; verktyget säger vilken fil det gäller.
- Principen *En fil, inget byggsteg* (1.2, punkt 7) gäller verktyget och är oförändrad: verktyget är fortfarande en HTML-fil utan nätverk. Det är analysen som kan bestå av flera filer.

### 6.2 Stabila id:n

- **Varje analys och varje element som går att länka till har ett globalt unikt id**, ett UUID (version 4) i fältet `uid`.
- **`uid` är inte det id som visas.** Det visade id:t (till exempel *C1* eller *P2*) finns kvar i `id`, visas i diagrammet och får ändras eller numreras om. `uid` visas aldrig och ändras aldrig, inte heller när elementet flyttas, byter text eller byter visat id.
- **Gamla filer utan `uid` får dem vid inläsning.** De skrivs till filen nästa gång den sparas.
- **En kopia är ett nytt element.** Kopiera, duplicera och klistra in ger nya `uid`.

### 6.3 Länkformatet

En länk är en referens från ett element till ett element i en annan analys:

```json
{ "diagram": "kollision.json", "element": "0b6f4c1e-8a57-4f0e-9a39-2f1d7c5e4b10" }
```

- **`diagram`** är målfilens namn, relativt projektmappen. **`element`** är målelementets `uid`.
- **Samma format i alla verktyg**, oavsett vilket verktyg som äger källan och målet.
- **En länk är bara en referens.** Inget kopieras och inget synkas. Varje verktyg äger sina egna data, och en länk ändrar aldrig målet.
- **Bara utgående länkar sparas**, i fältet `links` på källelementet. Inkommande länkar räknas fram när projektet läses in och finns bara som ett index i minnet. Indexet räknas om när en länk eller ett element ändras.
- **En länk vars mål saknas är bruten.** Den visas som bruten, sparas oförändrad och får aldrig stoppa inläsning, visning eller sparande. Den blir hel igen när målet finns.
- **Länkade element visar en länkikon.** Hel och bruten länk skiljs åt med form eller symbol, inte bara med färg (1.3, kapitel 3).

### 6.4 Navigera mellan analyser

- **Ett klick på en länk öppnar målanalysen med målelementet markerat** och synligt.
- **En brödsmulestig överst visar vägen**, till exempel *Solkurva › Kollision › Brand*. Varje steg går att klicka på.
- **Den som går tillbaka hamnar exakt där den var**: samma analys, samma markering och samma rullningsläge.
- **Stigen är kopplad till webbläsarens historik.** Bakåt- och framåtknappen går ett steg i stigen. Det som gäller för ångra är oförändrat: att navigera är inget steg att ångra (4.14).
- **Varje analys har sin egen ångra-historik**, som finns kvar så länge projektet är öppet.
- **Tangentbordet räcker.** Länkikonen nås och aktiveras utan mus (kapitel 5), och stegen i stigen är vanliga länkar eller knappar.

### 6.5 Filformatet

- **Bakåtkompatibelt.** Alla nya fält är valfria. En fil utan dem öppnas som i dag, och en ny fil utan länkar och referenser går att öppna i en äldre version av verktyget.
- **Små diffar.** Fälten skrivs alltid i samma ordning, med två mellanslags indrag och en avslutande radbrytning. Listor skrivs i modellens ordning och sorteras inte om. Ett valfritt fält utan innehåll utelämnas (ingen tom `links`).
- **Ingen författare och inga tidsstämplar** sparas i filerna. Det hör till git.
- **Ingen versionshantering i verktyget.** Git hanteras utanför.

### 6.6 AI-panelen i ett projekt

Panelen är fortfarande frikopplad från verktyget ([arkitektur.md](../arkitektur.md), avsnitt 10): den får modellen som indata och läser inga filer själv.

- **Omfånget går att välja.** Användaren väljer hur mycket som skickas med frågan: bara aktuell analys, aktuell analys och de direkt länkade (in- och utgående), eller hela projektet. Delade data som ett bibliotek följer med, men bara de poster som används i det som skickas.
- **Huvudvägen är ett verktyg som modellen anropar.** Panelen ger modellen verktyget `get_diagram` (*hämta diagram*), beskrivet med JSON Schema i OpenAI:s format för tool calling. Modellen får aktuell analys och hämtar själv länkade analyser när den behöver dem. Det gäller modeller med tool use (Claude, Gemini, Gemma 4). Omfångsvalet är reserv för modeller utan det stödet.

  ```json
  {
    "type": "function",
    "function": {
      "name": "get_diagram",
      "description": "Returns one diagram of the open project as JSON, with the library entries it uses. Use it to follow a link.",
      "parameters": {
        "type": "object",
        "properties": {
          "diagram": {
            "type": "string",
            "description": "File name of the diagram, as in the \"diagram\" field of a link."
          }
        },
        "required": ["diagram"],
        "additionalProperties": false
      }
    }
  }
  ```

- **Verktyget läser bara ur minnet.** Det gör inga nätverksanrop och läser inget utanför det öppna projektet. Saknas analysen får modellen ett felsvar som säger det, och samtalet fortsätter.
- **Verktyget som äger modellen levererar svaret.** Panelen får verktygsbeskrivningen och en funktion som svarar, på samma sätt som `getContext`, och översätter beskrivningen till varje leverantörs format.
- **Commit-meddelande på begäran.** Panelen kan ge en enradig sammanfattning av ändringarna som ett git-commit-meddelande, som användaren kopierar. Verktyget kör aldrig git.

### 6.7 Det som inte ingår

- Ingen översiktsvy med flera analyser samtidigt i verktygen. En analys i taget, med länkar emellan. Översikten finns i hubben ([design-hub.md](../design-hub.md), avsnitt 3).
- Ingen inbyggd versionshantering.
- Ingen synkning av data mellan verktyg.

**Nuläge (2026-11-14):** inget är ritat eller byggt. Alla verktyg öppnar och sparar en fil i taget (4.4).

### 6.8 Spårbarhet från HTA och STPA (senare steg)

Beslutat 2026-12-30: spårbarheten från HTA och STPA ska byggas, efter kedjelänkarna mellan Bowtie-diagram.

**Två sorters koppling** ska hållas isär:

- **Samma objekt:** en delad barriär finns på flera ställen ([lankar-bowtie.md](lankar-bowtie.md)).
- **Härledd från** eller **leder till:** en koppling mellan olika objekt, till exempel en felhändelse som kommer ur en felhandling i en HTA.

**Vad som ska gå att spåra:**

- **HTA → FETA och Bowtie.** Felhandlingar som identifieras i en HTA-analys blir felhändelser i FETA (eller orsaker i Bowtie). Från händelsen går det att se var den kommer ifrån.
- **STPA → FETA och Bowtie.** Osäkra styråtgärder (UCA) och förlustscenarier länkas till felhändelser i FETA och orsaker i Bowtie. Säkerhetskrav länkas till de barriärer som ska uppfylla dem.

**Förslag, inte beslutade:**

- Ett enda länktecken, som öppnar en lista med modelltyp (HTA, STPA, FETA, Bowtie), namn och sorts koppling, till exempel *härledd från uppgift 3.2*.
- Rapporten som beskriver en analys kan vara ett länkmål i samma lista.
- Provfall: återskapa den HRA-analys som bygger på en HTA, med spårbarhet från felhändelserna till HTA.

**Det som krockar med verktygen i dag** (kontrollerat i repona 2026-12-30):

- **HTA:** uppgifternas id (*1.1.2*) numreras om från trädet när filen öppnas. En länk kräver `uid` (6.2). En felhandling är en rad i TTA-tabellen (`ttaRecords`), som har ett eget `id`. Kolumnerna går att byta, så länken bör peka på raden, inte på en kolumn.
- **STPA:** UCA (*UCA-1*) och systemkrav (`constraints`, *SC1*) finns i modellen men saknar `uid`. Förlustscenarier finns inte som objekt, bara som text från AI-stödet, och går därför inte att länka till.
- **FETA:** händelserna har bara sina visade id:n och saknar `uid`.
- **Länkformatet (6.3)** bär varken sort eller riktning. *Härledd från* kräver ett nytt fält, och det ska avgöras om länken sparas i analysen den kommer från (6.3 i dag) eller i den som är härledd.

### 6.9 Serverapplikation för HFA Hub (förslag)

**Förslag 2026-12-31. Beslutat: distributionen med Kustomize, och (2027-01-01) att servern är ett tillval.** Syftet med en första server är att flera ska kunna dela samma projekt, och därmed samma kedja av bowtie-diagram. Kedjelänkarna är byggda i hfa-bowtie och hfa-ds men ännu inte mergade eller provade med en riktig mapp.

**Föreslagna steg, i ordning:**

1. **Prova kedjelänkarna med en riktig mapp** i Edge och Safari ([lankar-bowtie.md](lankar-bowtie.md), 7.5 punkt 17). De permanenta id:na (6.2) blir grunden för det servern lagrar, så de ska hålla först.
2. **Bestäm vad servern gör först.** Förslag: den lagrar projekt och diagram centralt, inget mer.
3. **Ett enkelt API** för att lista projekt och för att läsa och spara diagram, med samma `uid` som i filerna. Länkarna följer med i diagrammen (6.3) och får inget eget register.
4. **Bowtie väljer mellan lokal mapp och projekt på servern.** Mappläget finns kvar som i dag.
5. **Inloggning och behörigheter** byggs när grunden fungerar, men API:et utformas från början så att det går att säga vem som får se och ändra ett projekt.
6. **Sist driften:** var servern står, säkerhetskopior och hur HTA och STPA kopplas in (6.8).

Arkitekturen är utvecklad i [architecture-server.md](architecture-server.md).

**Distribution i kluster.** Beslutat 2026-12-31: tjänsten paketeras med **Kustomize** för ett Kubernetes- eller OpenShift-kluster. Ett skäl är att lära sig Kustomize, också för andra projekt. Upplägget är vanliga manifest i en bas och ett lager av ändringar per miljö, som körs med `kubectl apply -k`.

Förslag, inte beslutade:

- Utrullning från git med Argo CD eller Flux.
- En egen Operator först senare, om tjänsten behöver skötas aktivt, till exempel med databasmigreringar eller säkerhetskopior.

**Krockar med det som redan står, att lösa före bygget:**

- **Ingen server och ingen databas.** [arkitekturen](../arkitektur.md), avsnitt 1, motiverar det med sekretess och isolerade miljöer, och [design-hub.md](../design-hub.md), avsnitt 3, säger att hubben förblir en sida utan server. Beslutat 2027-01-01: servern är ett tillval. Verktygen går fortfarande att använda separat, utan den. Den ska också kunna stå i det egna nätet (förslag).
- **Länkar pekar på filnamn** (6.3). Servern måste behålla ett filnamn per diagram, unikt inom projektet, annars bryts länkarna. Att byta till diagrammets `uid` i länken vore en ändring av filformatet.
- **Filerna har varken författare eller tidsstämplar** (6.5), eftersom historiken hör till git. Med flera användare behöver servern åtminstone hindra att den som sparar sist skriver över någon annans ändring. Förslag: servern håller en version per diagram och nekar en sparning som bygger på en gammal version. Vem som ändrat och när sparas i så fall i servern, inte i filen.

**Att avgöra:**

1. Får analyserna lagras centralt, och var får servern stå?
2. Räcker det att den första versionen delar projekt, eller ska något mer in?
3. När ska inloggning finnas? Innan dess bör servern bara vara nåbar för den egna datorn eller ett slutet nät, och bara ha exempeldata.
