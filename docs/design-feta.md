# Design: FETA

**Status:** prototypfas (arbetssätt 1.6): verktyget är master tills alla delar finns i Penpot-filen *FETA*; där saknas ännu bland annat Event- och Results-vyernas innehåll, dialogerna och den horisontella orienteringen. Första version byggd (2026-12-02), AI-panelen och mittkolumnen (2026-12-03), markering och navigering som i HTA (2026-12-07) i [hfa-feta](https://github.com/larswpettersson/hfa-feta). Kravunderlaget är [kravunderlag-feta.md](kravunderlag-feta.md). Penpot-filen *FETA* (projektet *HFA Feta*, 2026-12-06) har ett eget bibliotek med grindar, händelsesymboler och händelserutor med statusfyllning bundna till tokens (Mode/Light och Mode/Dark), exemplet i vertikal orientering och applikationsvyn med tre kolumner. Länk- och upprepningsikonerna och statusfyllningarna är delade delar som ska flyttas till HFA DS. Engelsk version: [design-feta.en.md](design-feta.en.md).

De generella reglerna står i designprinciperna ([4.3 New](designprinciper.md), [4.4 Open… och Save](designprinciper.md), [4.10 titelraden](designprinciper.md), [4.14 ångra och gör om](designprinciper.md), [4.15 datafilen beskriver sitt format](designprinciper.md) och [5.2](designprinciper.md)). Det här dokumentet beskriver det som gäller för FETA.

## 1. Mål

FETA (Fault and Event Tree Analysis) ritar **orsak-konsekvensdiagram** enligt IEC 61508-7: en topphändelse, orsakssidan som ett felträd och konsekvenssidan med samma grindar, speglade. Det är en fördjupning av en Bowtie när en avgränsad del ska bli granskningsbar och vid behov kvantifierbar (CSM RA, RARA). Modellen är ett nät, inte en händelsekedja.

## 2. Beslut

1. **Grindar:** OCH och ELLER, plus överföring (transfer). Inget K-av-N.
2. **Händelser (IEC 61025):** rektangel för topphändelse (tjock kant), mellanhändelser och konsekvenser (rundade hörn). Grundhändelse har en cirkel, outvecklad händelse en romb, hus-händelse ett hus (överstruket när villkoret inte gäller) och överföring en triangel, på inputsidan av rutan.
3. **Konsekvenssidan:** varje konsekvens är en grind vars inputs är topphändelsen och övriga händelser (t.ex. "Barriär Y fallerar"). Konsekvenserna ligger ytterst, deras inputs mellan dem och topphändelsen, som barriärerna i en Bowtie.
4. **Orientering** är en visningsinställning (sparas i webbläsaren, inte i filen). *Vertical:* orsaker under topphändelsen, konsekvenser över. *Horizontal:* orsaker till vänster, konsekvenser till höger, som i Bowtie. Symbolerna roteras, texten är alltid vågrät.
5. **Hörn:** id uppe till vänster, länk till barriär nere till vänster (kedja och statusbokstav), upprepad händelse nere till höger (pilar och antal).
6. **Status:** en länkad händelse fylls med barriärens statusfärg (`background.success`, `background.warning`, `background.error`; okänd = `background.sunken` med streckad kant). Bokstaven I/P/N/? i länken gör att färgen aldrig är enda ledtråden.
7. **Länkar** pekar på barriären i biblioteket (`barrier.ref`), inte på ett diagram. Klick på länken visar förekomsterna; finns bara en annan hoppar verktyget dit. Högerklick ger *Show links*.
8. **Upprepade händelser** är samma händelse (samma id i `events`). En textändring gäller alla och ger en varning. Beräkningen räknar dem inte som oberoende.
9. **Kvantifiering** är valfri. Med sannolikhet på alla grund- och outvecklade händelser visas exakta sannolikheter (Shannon-expansion över de upprepade händelserna); annars är analysen kvalitativ. Minimala snittmängder för topphändelsen visas alltid.
10. **Filformat:** egen JSON (`format: "hfa-feta"`, version 1) med `$comment` först (4.15).
11. **Layout som i STPA och HTA:** tre kolumner under titelraden. Diagrammet till vänster, vyerna **▾ Event** och **▾ Results** i mitten (de fälls ihop med ▾ och valet sparas, 4.12) och AI-panelen till höger. Dragfält mellan kolumnerna (4.11) byggs senare, för alla verktyg samtidigt.
12. **AI-panelen** är den gemensamma panelen (`ai-assist.js`) med titeln *FETA analysis* och konfigurationen i `scripts/feta-ai.js`. Med varje fråga går analysen, de minimala snittmängderna och sannolikheterna, och den valda händelsen som scope. Systemprompten stöttar formuleringen "Barriär X fallerar" och säger att AI:n aldrig hittar på sannolikheter, bara föreslår dem med angiven källa (t.ex. RARA). Förslag är en patch (`remove`, `events`, `set`, `add`, `consequences`) eller en hel analys, och tillämpas genom samma kontroll som en öppnad fil, som ett steg som kan ångras.
13. **New och Open…** frågar som i de andra verktygen (*Cancel*, *Don't save*, *Save*), och New rensar AI-samtalet.
14. **Markering och navigering som i HTA** (designprinciperna 5.3 och 5.11, 2026-12-07): indikeringen (musen eller pilarna) har `shadow.hovered`, valet `shadow.selected`, båda utan märkesfärg. Ett klick eller Ctrl/⌘+Enter väljer, Enter eller F2 redigerar texten, och musen startar aldrig redigering (inget dubbelklick). Enter bekräftar och väljer, Esc ångrar och lämnar bara indikeringen. Under redigering har händelsen ingen skugga. Grinden och symbolen hör till händelsen: de får samma indikering och val (skuggan och glorian, som pilarna i STPA), och ett klick eller en hovring på dem gäller händelsen. I Penpot-filen FETA är grindarna, symbolerna och händelserutorna varianter med `State` = Unselected, Hovered och Selected, som Task, Card och Barrier i HFA DS.
15. **Mittkolumnen fyller höjden:** Event tar den höjd den behöver, Results fyller resten och rullar inuti, så att långa listor med snittmängder aldrig går utanför panelen.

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
  Scenario: Event och Results ligger mellan diagrammet och AI-panelen och fälls ihop med ▾
    Then Event och Results ligger till höger om diagrammet och till vänster om AI-panelen
    When användaren klickar på ▾ Results
    Then Results visar bara rubriken
    And valet finns kvar när sidan laddas om

  @FETA-VIEW-2
  Scenario: Results fyller mittkolumnen och rullar inuti den
    Given analysen har många minimala snittmängder
    Then Event slutar ovanför Results och Results slutar vid kolumnens nederkant
    And listan rullar inuti Results
    When användaren fäller ihop ▾ Event
    Then Results blir högre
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
