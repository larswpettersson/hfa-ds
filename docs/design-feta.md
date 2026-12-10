# Design: FETA

**Status:** prototypfas (arbetssätt 1.6): verktyget är master tills alla delar finns i Penpot-filen *FETA*; där saknas ännu bland annat Results-vyns innehåll, dialogerna och den horisontella orienteringen. Första version byggd (2026-12-02), AI-panelen och mittkolumnen (2026-12-03), markering och navigering som i HTA (2026-12-07), Events-tabellen och dragfälten (2026-12-08) i [hfa-feta](https://github.com/larswpettersson/hfa-feta). Kravunderlaget är [kravunderlag-feta.md](kravunderlag-feta.md). Penpot-filen *FETA* (projektet *HFA Feta*, 2026-12-06) har ett eget bibliotek med grindar, händelsesymboler och händelserutor med statusfyllning bundna till tokens (Mode/Light och Mode/Dark), exemplet i vertikal orientering och applikationsvyn med tre kolumner. Länk- och upprepningsikonerna och statusfyllningarna är delade delar som ska flyttas till HFA DS. Engelsk version: [design-feta.en.md](design-feta.en.md).

De generella reglerna står i designprinciperna ([4.3 New](designprinciper.md), [4.4 Open… och Save](designprinciper.md), [4.10 titelraden](designprinciper.md), [4.14 ångra och gör om](designprinciper.md), [4.15 datafilen beskriver sitt format](designprinciper.md) och [5.2](designprinciper.md)). Det här dokumentet beskriver det som gäller för FETA.

## 1. Mål

FETA (Fault and Event Tree Analysis) ritar **orsak-konsekvensdiagram** enligt IEC 61508-7: en topphändelse, orsakssidan som ett felträd och konsekvenssidan med samma grindar, speglade. Det är en fördjupning av en Bowtie när en avgränsad del ska bli granskningsbar och vid behov kvantifierbar (CSM RA, RARA). Modellen är ett nät, inte en händelsekedja.

## 2. Beslut

1. **Grindar:** OCH och ELLER, plus överföring (transfer). Inget K-av-N. *Granskat 2026-12-10: gäller.*
2. **Händelser (IEC 61025):** rektangel för topphändelse (tjock kant), mellanhändelser och konsekvenser. Grundhändelse har en cirkel, outvecklad händelse en romb, hus-händelse ett hus (överstruket när villkoret inte gäller) och överföring en triangel, på inputsidan av rutan. Formspråket är Bowtiens: **orsaker** (löv som inte är länkade till en barriär: grund-, outvecklade och hus-händelser) och **konsekvenser** har rundade hörn (radie 16). Topphändelsen och **felhändelserna som är barriärer som fallerar** (mellanhändelser, och händelser som är länkade till en barriär) har raka hörn. *Granskat 2026-12-10: designen gäller; orsakerna fick rundade hörn som konsekvenserna.*
3. **Konsekvenssidan:** varje konsekvens är en grind vars inputs är topphändelsen och övriga händelser (t.ex. "Barriär Y fallerar"). Konsekvenserna ligger ytterst, deras inputs mellan dem och topphändelsen, som barriärerna i en Bowtie. *Granskat 2026-12-10: gäller.*
4. **Orientering** är en visningsinställning (sparas i webbläsaren, inte i filen). *Vertical:* orsaker under topphändelsen, konsekvenser över. *Horizontal:* orsaker till vänster, konsekvenser till höger, som i Bowtie. Symbolerna roteras, texten är alltid vågrät. *Granskat 2026-12-10: gäller, men utritningen ska vara mer kompakt:* se kravet FETA-LAYOUT-1 nedan.
   - **FETA-LAYOUT-1, kompakt utritning (SMART):** Vid 100 % zoom ska det tomma avståndet mellan två intilliggande händelserutor på samma nivå vara högst 16 px, och avståndet mellan två nivåer högst 64 px (det grinden och kopplingarna behöver). Exemplet (New) ska då ta högst 80 % av ytan det tog 2026-12-08 (840 × 808 px vertikalt, 1 384 × 480 px horisontellt), utan att rutor, symboler eller kopplingar överlappar. Kravet gäller båda orienteringarna, verifieras med ett automatiskt test på exemplet och ska vara uppfyllt innan designfasen börjar (arbetssätt 1.6). Uppfylls sedan 2026-12-10: 784 × 680 och 1 160 × 400 px.
5. **Hörn:** id uppe till vänster, länk till barriär nere till vänster (kedja och statusbokstav), upprepad händelse nere till höger (pilar och antal). I rundade rutor flyttas hörnen in från kurvan (id minst 12 px från kanten). *Granskat 2026-12-10: gäller; id:t på konsekvenserna låg för nära kanten och är flyttat.*
6. **Status:** en länkad händelse fylls med barriärens statusfärg (`background.success`, `background.warning`, `background.error`; okänd = `background.sunken` med streckad kant). Bokstaven I/P/N/? i länken gör att färgen aldrig är enda ledtråden. *Granskat 2026-12-10:* händelserna före topphändelsen ska visas som **preventiva barriärer** med samma utritning som de reaktiva barriärerna på konsekvenssidan, enhetligt med Bowtie. **Beslut:** varje händelse som är länkad till en barriär ("Barriär X fallerar") ritas likadant på båda sidor, med statusfyllnad och länkhörn; orsaker och grindhändelser (t.ex. G1, E4) förblir vanliga rutor.
   - **En barriär kan inte vara ett löv (2026-12-10).** Löv (grund-, outvecklade och hus-händelser) är alltid **orsaker**. En barriär som fallerar är alltid en **grindhändelse** med egna inputs (sätten den fallerar på): på orsakssidan en preventiv barriär (t.ex. G1), på konsekvenssidan en reaktiv barriär mellan topphändelsen och konsekvensen. Länk och status hör till barriären, alltså till grindhändelsen och inte till löven. Exemplet, filformatet, Events-tabellen och Penpot-komponenterna ska följa detta; hur är under arbete (avsnitt 4).
7. **Länkar** pekar på barriären i biblioteket (`barrier.ref`), inte på ett diagram. Klick på länken visar förekomsterna; finns bara en annan hoppar verktyget dit. Högerklick ger *Show links*. *Granskat 2026-12-10: avvaktar.* Funktionen finns i prototypen men utvecklas inte vidare förrän hfa-hub finns, eftersom det är oklart hur länkarna ska fungera mellan verktygen. Den finns kvar i prototypen för utvärdering och test.
8. **Upprepade händelser** är samma händelse (samma id i `events`). En textändring gäller alla och ger en varning. Beräkningen räknar dem inte som oberoende. *Granskat 2026-12-10: beskrivningen gäller, men vidare utveckling i applikationen avvaktar. Funktionen finns kvar i prototypen för utvärdering och test.*
   - **Så läggs en upprepad händelse in:** högerklicka på grinden där händelsen ska in igen och välj *Add existing input…* och händelsen. Den nya förekomsten pekar på samma id; ingen kopia skapas.
   - **Så beter den sig:** alla förekomster visar samma text, typ, sannolikhet och barriärlänk, och har pilar och antal nere till höger. Ändras något på en förekomst (i diagrammet eller i Events-tabellen, där händelsen är en rad) gäller det alla, och en textändring ger en varning med antalet. Att ta bort en förekomst tar bara bort den, och den sista tar bort händelsen. I beräkningen är händelsen en och samma variabel: snittmängderna minimeras över den, och sannolikheten räknas exakt med Shannon-expansion (upp till 16 upprepade händelser, annars visas ingen sannolikhet).
9. **Kvantifiering** är valfri. Med sannolikhet på alla grund- och outvecklade händelser visas exakta sannolikheter (Shannon-expansion över de upprepade händelserna); annars är analysen kvalitativ. Minimala snittmängder för topphändelsen visas alltid. *Granskat 2026-12-10: gäller men ska verifieras och granskas* (avsnitt 4).
10. **Filformat:** egen JSON (`format: "hfa-feta"`, version 1) med `$comment` först (4.15). *Granskat 2026-12-10: gäller.*
11. **Layout som i STPA och HTA:** tre kolumner under titelraden. Diagrammet till vänster, vyerna **▾ Events** och **▾ Results** i mitten (de fälls ihop med ▾ och valet sparas, 4.12) och AI-panelen till höger, med dragfält mellan kolumnerna (17). *Granskat 2026-12-10: testas.*
   - **Anmärkning, att dölja kolumner (förslag, byggs inte än):** det kan behövas ett sätt att dölja kolumner för att ge diagrammet hela bredden, som panelerna i VS Code. Förslag med samma kortkommandon som där: **Ctrl/⌘+B** visar och döljer mittkolumnen (som *Primary Side Bar*), **Ctrl/⌘+Alt+B** (⌘+⌥+B) AI-panelen (som *Secondary Side Bar*; *A* fungerar redan) och **Ctrl/⌘+K Z** bara diagrammet (som *Zen Mode*), där Esc Esc går tillbaka. Valet sparas i webbläsaren. Ctrl+B öppnar bokmärken i Firefox och måste fångas av sidan. Gäller i så fall alla verktyg (4.12).
12. **AI-panelen** är den gemensamma panelen (`ai-assist.js`) med titeln *FETA analysis* och konfigurationen i `scripts/feta-ai.js`. Med varje fråga går analysen, de minimala snittmängderna och sannolikheterna, och den valda händelsen som scope. Systemprompten stöttar formuleringen "Barriär X fallerar" och säger att AI:n aldrig hittar på sannolikheter, bara föreslår dem med angiven källa (t.ex. RARA). Förslag är en patch (`remove`, `events`, `set`, `add`, `consequences`) eller en hel analys, och tillämpas genom samma kontroll som en öppnad fil, som ett steg som kan ångras. *Granskat 2026-12-10: behålls som den är.*
13. **New och Open…** frågar som i de andra verktygen (*Cancel*, *Don't save*, *Save*), och New rensar AI-samtalet. *Granskat 2026-12-10: gäller.*
14. **Markering och navigering som i HTA** (designprinciperna 5.3 och 5.11, 2026-12-07): indikeringen (musen eller pilarna) har `shadow.hovered`, valet `shadow.selected`, båda utan märkesfärg. Ett klick eller Ctrl/⌘+Enter väljer, Enter eller F2 redigerar texten, och musen startar aldrig redigering (inget dubbelklick). Enter bekräftar och väljer, Esc ångrar och lämnar bara indikeringen. Under redigering har händelsen ingen skugga. Grinden och symbolen hör till händelsen: de får samma indikering och val (skuggan och glorian, som pilarna i STPA), och ett klick eller en hovring på dem gäller händelsen. I Penpot-filen FETA är grindarna, symbolerna och händelserutorna varianter med `State` = Unselected, Hovered och Selected, som Task, Card och Barrier i HFA DS.
15. **Mittkolumnen fyller höjden:** Events tar den höjd den behöver, Results fyller resten och rullar inuti, så att långa listor med snittmängder aldrig går utanför panelen.
16. **Events-tabellen ersätter Event-formuläret** (2026-12-08, ritad i Penpot först), som TTA-tabellen i HTA och strukturtabellerna i STPA. En rad per händelse i `events`, i id-ordning, med kolumnerna Id, Text, Kind, Probability, Barrier och Status. En upprepad händelse är en rad. För en husfelhändelse visar Probability om villkoret gäller (*yes (on)* eller *no (off)*). Så syns alla sannolikheter samtidigt, och tomma celler visar vad som saknas för en kvantitativ analys.
    - **Grindhändelserna** (topphändelsen, mellanhändelserna och konsekvenserna) och överföringarna är inga rader. Deras text redigeras i diagrammet (Enter eller F2), grinden byts med O, och en befintlig händelse eller en överföring läggs till som ingång med högerklick, *Add existing input…*.
    - **Tabellen följer 5.9:** valet delas med diagrammet, och tabellen är ett Tab-steg. Pilarna flyttar mellan cellerna, och ↑/↓ till en annan rad väljer den händelsen i diagrammet (dess första förekomst) medan fokus stannar i tabellen. Enter eller F2 redigerar cellen, liksom att börja skriva. Enter sparar, Esc ångrar och Tab sparar och går vidare. Esc utan pågående redigering går tillbaka till diagrammet med indikeringen på den valda händelsen. Varje sparad cell är ett steg som kan ångras.
    - **Valda raden** har `background.info` i alla celler, som TTA Row. Id kan inte redigeras.
17. **Dragfält mellan kolumnerna** (4.11): ett mellan diagrammet och mittkolumnen och ett mellan mittkolumnen och AI-panelen. Fältet är 16 px med en 4 px rundad stapel i `background.info`. Dra med musen, eller ge fältet fokus och tryck ←/→ (40 px per tryck). Fälten har `role="separator"`, och bredderna sparas i webbläsaren. Fältet vid AI-panelen är den gemensamma panelens eget (`ai-resize`), med 4.11-utseendet i FETA; den gemensamma koden ändras inte. Standardbredderna: mittkolumnen 452 px, AI-panelen 440 px.

## 3. Krav i Gherkin

Varje scenario har ett test i `tests/feta/` med id:t först i namnet. Scenarier med `@later` hoppas över.

### FETA-GATE: grindar

```gherkin
Feature: Grindar
  @FETA-GATE-1
  Scenario: OCH och ELLER växlas
    Given topphändelsen är vald och har en ELLER-grind
    When användaren trycker O
    Then grinden är OCH
    And Ctrl/⌘+Z gör den till ELLER igen

  @FETA-GATE-2
  Scenario: Ett input läggs till under vald grind
    Given en mellanhändelse är vald
    When användaren trycker I
    Then en ny grundhändelse finns som input till mellanhändelsen
    And dess text redigeras direkt
```

### FETA-SYM: symboler

```gherkin
Feature: Symboler enligt IEC 61025
  @FETA-SYM-1
  Scenario: Varje händelsetyp har sin symbol
    Given exemplet är öppet
    Then grundhändelser har en cirkel, outvecklade en romb och hus-händelser ett hus
    And grindarna har titeln "AND gate" eller "OR gate"
```

### FETA-ORIENT: orientering

```gherkin
Feature: Orientering
  @FETA-ORIENT-1
  Scenario: Liggande som i Bowtie
    When användaren väljer Horizontal
    Then orsakerna ligger till vänster om topphändelsen och konsekvenserna till höger
    And symbolerna är roterade 90 grader och texten är vågrät

  @FETA-ORIENT-2
  Scenario: Orienteringen hör inte till analysen
    Given användaren har valt Horizontal
    When analysen sparas
    Then filen säger ingenting om orientering
    And analysen har inga osparade ändringar på grund av valet
    And valet finns kvar när sidan laddas om
```

### FETA-CORNER: hörn och status

```gherkin
Feature: Hörn och status
  @FETA-CORNER-1
  Scenario: Id, länk och upprepning
    Given en händelse som är länkad till en barriär och förekommer två gånger
    Then id står uppe till vänster, länken nere till vänster och "2" nere till höger

  @FETA-CORNER-2
  Scenario: Statusfärg och bokstav
    Given en händelse länkad till en barriär med status partly
    Then rutan har fyllnaden background.warning och länken visar P
    And en olänkad händelse har ingen statusfyllnad

  @FETA-CORNER-3
  Scenario: Rundade hörn på orsaker och konsekvenser, raka på barriärer
    Then konsekvenserna och orsakerna (olänkade grund-, outvecklade och hus-händelser) har rundade hörn
    And topphändelsen, mellanhändelserna och de länkade händelserna (barriärer som fallerar) har raka hörn
    And id:t på en konsekvens står minst 12 px från kanten

  @FETA-CORNER-4
  Scenario: Preventiva och reaktiva barriärer ritas likadant
    Given E2 är länkad till en barriär och förekommer före och efter topphändelsen
    Then båda förekomsterna har samma statusfyllnad, kant, hörn och länkhörn
    And G1 och E4, som inte är länkade, har ingen statusfyllnad
```

### FETA-LAYOUT: utritning

```gherkin
Feature: Kompakt utritning
  @FETA-LAYOUT-1
  Scenario: Exemplet ritas kompakt i båda orienteringarna
    Given exemplet är öppet
    Then avståndet mellan två rutor på samma nivå är högst 16 px
    And avståndet mellan två nivåer är högst 64 px
    And diagrammets yta är högst 80 % av ytan 2026-12-08, vertikalt och horisontellt
```

### FETA-LINK: länkar

```gherkin
Feature: Länkar till barriären
  @FETA-LINK-1
  Scenario: En annan förekomst ger ett direkt hopp
    Given barriären förekommer på två ställen
    When användaren klickar på länken på det ena
    Then det andra är valt

  @FETA-LINK-2
  Scenario: Högerklick visar länkarna
    When användaren högerklickar på en länkad händelse
    Then menyn har "Show links"
```

### FETA-REPEAT: upprepade händelser

```gherkin
Feature: Upprepade händelser
  @FETA-REPEAT-1
  Scenario: Textändring gäller alla förekomster
    Given en händelse förekommer två gånger
    When användaren ändrar texten på den ena
    Then båda visar den nya texten
    And en varning säger att ändringen gäller två förekomster
```

### FETA-CALC: beräkning

```gherkin
Feature: Kvalitativ och kvantitativ analys
  @FETA-CALC-1
  Scenario: Upprepade händelser räknas inte som oberoende
    Given exemplet, där E2 finns både på orsakssidan och under C2
    Then C2 har sannolikheten 5,495e-5 och inte produkten av sidornas sannolikheter
    And topphändelsens minimala snittmängder är {E4} och {E1, E2}

  @FETA-CALC-2
  Scenario: Utan sannolikheter är analysen kvalitativ
    Given en grundhändelse saknar sannolikhet
    Then analyspanelen säger "Qualitative" och nämner händelsen

  @FETA-CALC-3
  Scenario: Hus-händelsen är en strömbrytare
    When hus-händelsen under en OCH-grind sätts till "no (off)"
    Then den grenen kan inte inträffa och försvinner ur snittmängderna
```

### FETA-FILE: filen

```gherkin
Feature: Analysfilen
  @FETA-FILE-1
  Scenario: Save skriver formatnoten först
    When användaren väljer Save
    Then filen börjar med $comment, som är verktygets formatNote
    And filen öppnas igen utan förändring

  @FETA-FILE-2
  Scenario: En felaktig fil öppnas inte
    When användaren öppnar en fil där ett input pekar på en händelse som inte finns
    Then ett meddelande säger vad som är fel
    And analysen som var öppen är kvar
```

### FETA-NAV: tangentbordet

```gherkin
Feature: Navigering
  @FETA-NAV-1
  Scenario: Pilarna följer skärmen, Ctrl/⌘+Enter väljer, Enter redigerar
    Given topphändelsen är indikerad
    When användaren trycker pil ned
    Then händelsen närmast under topphändelsen är indikerad men inte vald
    And mellanslag väljer ingenting
    When användaren trycker Ctrl/⌘+Enter och sedan Enter
    Then den är vald och dess text redigeras, utan skugga

  @FETA-NAV-2
  Scenario: Enter bekräftar och väljer, Esc ångrar och lämnar indikeringen
    Given en mellanhändelse är vald
    When användaren trycker F2, skriver en ny text och trycker Enter
    Then texten är sparad och händelsen är vald
    When användaren trycker Enter, skriver och trycker Esc
    Then texten är oförändrad och händelsen är indikerad men inte vald

  @FETA-NAV-3
  Scenario: Musen indikerar och väljer men redigerar aldrig
    When användaren för musen över en händelse
    Then den har skuggan shadow.hovered men är inte vald
    When användaren dubbelklickar på den
    Then den är vald med skuggan shadow.selected och ingen text redigeras
    When musen lämnar händelserna och användaren trycker pil vänster
    Then indikeringen fortsätter från händelsen musen senast var över
    When frågefältet i AI-panelen har fokus och användaren klickar på en händelse och trycker Enter
    Then händelsens text redigeras och ingen fråga skickas

  @FETA-NAV-4
  Scenario: Grinden och symbolen delar händelsens indikering och val
    When användaren för musen över grinden till en mellanhändelse
    Then händelsen och dess grind har skuggan shadow.hovered
    When användaren klickar på symbolen till en grundhändelse
    Then händelsen och dess symbol har valets gloria
```

### FETA-UNDO: ångra

```gherkin
Feature: Ångra och gör om
  @FETA-UNDO-1
  Scenario: Borttagning ångras
    Given en mellanhändelse är vald
    When användaren trycker Delete och sedan Ctrl/⌘+Z
    Then mellanhändelsen och dess inputs är tillbaka
    And Ctrl/⌘+Shift+Z tar bort den igen
```

### FETA-AI: AI-panelen

```gherkin
Feature: AI-panelen
  @FETA-AI-1
  Scenario: Analysen, resultaten och markeringen följer med frågan
    Given AI-panelen "FETA analysis" är öppen och E2 är vald
    When användaren ställer en fråga
    Then frågan har med analysen, de minimala snittmängderna och sannolikheterna
    And scopet är "E2 Barrier X fails"

  @FETA-AI-2
  Scenario: En patch från svaret tillämpas som ett steg
    Given svaret har en patch som lägger till E9 under G1 och tar bort E4
    When användaren väljer Apply to diagram
    Then analysen har E9 under G1 och inte E4
    And Ctrl/⌘+Z ångrar hela patchen

  @FETA-AI-3
  Scenario: En patch som gör modellen felaktig tillämpas inte
    Given svaret har en patch som pekar på en händelse som inte finns
    When användaren väljer Apply to diagram
    Then analysen är oförändrad
```

### FETA-VIEW: mittkolumnen

```gherkin
Feature: Mittkolumnen
  @FETA-VIEW-1
  Scenario: Events och Results ligger mellan diagrammet och AI-panelen och fälls ihop med ▾
    Then Events och Results ligger till höger om diagrammet och till vänster om AI-panelen
    When användaren klickar på ▾ Results
    Then Results visar bara rubriken
    And valet finns kvar när sidan laddas om

  @FETA-VIEW-2
  Scenario: Results fyller mittkolumnen och rullar inuti den
    Given analysen har många minimala snittmängder
    Then Events slutar ovanför Results och Results slutar vid kolumnens nederkant
    And listan rullar inuti Results
    When användaren fäller ihop ▾ Events
    Then Results blir högre
```

### FETA-TABLE: Events-tabellen

```gherkin
Feature: Events-tabellen
  @FETA-TABLE-1
  Scenario: En rad per händelse
    Given exemplet är öppet
    Then Events-tabellen har raderna E1 till E5 i den ordningen
    And E2, som förekommer två gånger, är en rad
    And grindhändelserna TE, G1, C1 och C2 är inga rader

  @FETA-TABLE-2
  Scenario: Valet delas med diagrammet
    When användaren väljer E2 i diagrammet
    Then raden E2 är vald i tabellen
    When användaren klickar på raden E4
    Then E4 är vald i diagrammet

  @FETA-TABLE-3
  Scenario: Pilarna flyttar mellan cellerna och väljer raden
    Given cellen Text på raden E1 är aktiv
    When användaren trycker pil ned
    Then E2 är vald i diagrammet och fokus är kvar i tabellen
    When användaren trycker pil höger
    Then cellen Kind på raden E2 är aktiv

  @FETA-TABLE-4
  Scenario: Enter redigerar cellen, Enter sparar och Esc ångrar
    Given cellen Probability på raden E1 är aktiv
    When användaren trycker Enter, skriver 0.02 och trycker Enter
    Then E1 har sannolikheten 0.02 och Ctrl/⌘+Z gör den 0.01 igen
    When användaren börjar skriva 0.5 och trycker Esc
    Then E1 har sannolikheten 0.01

  @FETA-TABLE-5
  Scenario: En ogiltig sannolikhet sparas inte
    When användaren skriver 2 i cellen Probability och trycker Enter
    Then ett meddelande säger att sannolikheten ska vara mellan 0 och 1
    And sannolikheten är oförändrad

  @FETA-TABLE-6
  Scenario: Esc utan redigering går tillbaka till diagrammet
    Given raden E4 är vald och tabellen har fokus
    When användaren trycker Esc
    Then diagrammet har fokus och E4 är indikerad

  @FETA-TABLE-7
  Scenario: En befintlig händelse läggs till som ingång med högerklick
    When användaren högerklickar på G1 och väljer Add existing input… och E4
    Then G1 har E4 som ingång och E4 förekommer två gånger
```

### FETA-DRAG: dragfälten

```gherkin
Feature: Dragfält mellan kolumnerna
  @FETA-DRAG-1
  Scenario: Dragfältet mellan diagrammet och mittkolumnen
    When användaren drar fältet mellan diagrammet och mittkolumnen 100 px åt vänster
    Then mittkolumnen är 100 px bredare
    And bredden finns kvar när sidan laddas om

  @FETA-DRAG-2
  Scenario: Dragfälten med tangentbordet
    Given fältet mellan diagrammet och mittkolumnen har fokus
    When användaren trycker pil vänster
    Then mittkolumnen är 40 px bredare
    And fältet har rollen separator

  @FETA-DRAG-3
  Scenario: Dragfältet vid AI-panelen syns mellan kolumnerna
    Then fältet vid AI-panelen ligger mellan mittkolumnen och AI-panelen och är 16 px brett
    When det har fokus och användaren trycker pil vänster
    Then AI-panelen är 40 px bredare
```

### Senare

```gherkin
Feature: Senare
  @FETA-LATER-1 @later
  Scenario: Export till Open-PSA MEF och Mermaid

  @FETA-LATER-3 @later
  Scenario: Barriärbiblioteket och HFA Hub: länkar åt båda håll, STPA-UCA som händelser, RARA-sannolikheter från HTA
```

## 4. Öppna frågor

- Lodrät orientering: orsaker under topphändelsen (klassiskt felträd) och konsekvenser över. Ska konsekvenserna i stället ligga under och orsakerna över (tiden nedåt)?
- Sannolikheternas enhet (per behov eller per år) är inte angiven i filen än.
- **Verifiering av beräkningen (beslut 9):** jämför snittmängder och sannolikheter med ett oberoende verktyg (t.ex. SCRAM eller XFTA via Open-PSA MEF) på en uppsättning testfall med upprepade händelser, hus-händelser och överföringar, och låt en person med kunskap i felträdsanalys granska metoden.
