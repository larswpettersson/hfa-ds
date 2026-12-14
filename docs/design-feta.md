# Design: FETA

**Status:** prototypfas (arbetssätt 1.6): verktyget är master tills alla delar finns i Penpot-filen *FETA*; där saknas ännu bland annat Results-vyns innehåll, dialogerna och den horisontella orienteringen. Första version byggd (2026-12-02), AI-panelen och mittkolumnen (2026-12-03), markering och navigering som i HTA (2026-12-07), Events-tabellen och dragfälten (2026-12-08) i [hfa-feta](https://github.com/larswpettersson/hfa-feta). Kravunderlaget är [kravunderlag-feta.md](kravunderlag-feta.md). Penpot-filen *FETA* (projektet *HFA Feta*, 2026-12-06) har ett eget bibliotek med grindar, händelsesymboler och händelserutor med statusfyllning bundna till tokens (Mode/Light och Mode/Dark), exemplet i vertikal orientering och applikationsvyn med tre kolumner. Länk- och upprepningsikonerna och statusfyllningarna är delade delar som ska flyttas till HFA DS. Engelsk version: [design-feta.en.md](design-feta.en.md).

De generella reglerna står i designprinciperna ([4.3 New](designprinciper.md), [4.4 Open… och Save](designprinciper.md), [4.10 titelraden](designprinciper.md), [4.14 ångra och gör om](designprinciper.md), [4.15 datafilen beskriver sitt format](designprinciper.md) och [5.2](designprinciper.md)). Det här dokumentet beskriver det som gäller för FETA.

## 1. Mål

FETA (Fault and Event Tree Analysis) ritar **orsak-konsekvensdiagram** enligt IEC 61508-7: en topphändelse, orsakssidan som ett felträd och konsekvenssidan med samma grindar, speglade. Det är en fördjupning av en Bowtie när en avgränsad del ska bli granskningsbar och vid behov kvantifierbar (CSM RA, RARA). Modellen är ett nät, inte en händelsekedja.

## 2. Beslut

1. **Grindar:** OCH och ELLER, plus överföring (transfer). Inget K-av-N. *Granskat 2026-12-10: gäller.*
2. **Händelser (IEC 61025):** rektangel för topphändelse (tjock kant), mellanhändelser och konsekvenser. Grundhändelse har en cirkel, outvecklad händelse en romb, hus-händelse ett hus (överstruket när villkoret inte gäller) och överföring en triangel, på inputsidan av rutan. Formspråket är Bowtiens: **orsaker** (löv som inte är barriärer) och **konsekvenser** som är ändpunkter har rundade hörn (radie 16). Topphändelsen, mellanhändelserna, **barriärerna** (också som löv, beslut 6) och en konsekvens som en annan följer har raka hörn (2026-12-10, beslut 19). *Granskat 2026-12-10: designen gäller; orsakerna fick rundade hörn som konsekvenserna.*
3. **Konsekvenssidan:** varje konsekvens är en grind vars inputs är topphändelsen och övriga händelser (t.ex. "Barriär Y fallerar"). Konsekvenserna ligger ytterst, deras inputs mellan dem och topphändelsen, som barriärerna i en Bowtie. *Granskat 2026-12-10: gäller.*
4. **Orientering** är en visningsinställning (sparas i webbläsaren, inte i filen). *Vertical:* orsaker under topphändelsen, konsekvenser över. *Horizontal:* orsaker till vänster, konsekvenser till höger, som i Bowtie. Symbolerna roteras, texten är alltid vågrät. *Granskat 2026-12-10: gäller, men utritningen ska vara mer kompakt:* se kravet FETA-LAYOUT-1 nedan.
   - **FETA-LAYOUT-1, kompakt utritning (SMART):** Vid 100 % zoom ska det tomma avståndet mellan två intilliggande händelserutor på samma nivå vara högst 16 px, och avståndet mellan två nivåer högst 64 px (det grinden och kopplingarna behöver). En analys ska då ta högst 80 % av ytan den tog med avstånden från 2026-12-08 (192 px mellan rutorna och 160 px mellan nivåerna vertikalt, 104 och 280 px horisontellt, 48 px marginal), utan att rutor, symboler eller kopplingar överlappar. Kravet gäller båda orienteringarna, verifieras med ett automatiskt test på exemplet och ska vara uppfyllt innan designfasen börjar (arbetssätt 1.6). Uppfylls sedan 2026-12-10 (för det tidigare exemplet 784 × 680 i stället för 840 × 808 px och 1 160 × 400 i stället för 1 384 × 480 px).
5. **Hörn:** id uppe till vänster, länk till barriär nere till vänster (kedja och statusbokstav, bara på barriärer, beslut 6), upprepad händelse nere till höger (pilar och antal). I rundade rutor flyttas hörnen in från kurvan (id minst 12 px från kanten). *Granskat 2026-12-10: gäller; id:t på konsekvenserna låg för nära kanten och är flyttat.*
6. **Barriärer och status: en rekommenderad form, inte krav** (2026-12-10, efter granskningen samma dag). Reglerna för strukturen guidar men låser inte in användaren:
   - **En barriär är en markering**, `barrier: {ref?, status}`, på ett löv eller en mellanhändelse, aldrig på topphändelsen eller en konsekvens. Ett löv som är barriär är en barriär som **inte är utvecklad än**; den utvecklas med C till en mellanhändelse vars inputs är sätten den fallerar på (beslut 19). Båda är tillåtna.
   - **Formen följer rollen, som i Bowtie:** orsaker och konsekvenser (ändpunkterna) har rundade hörn; barriärer har raka hörn och statusfyllnad, både som löv och utvecklade. En barriär som löv behåller sin IEC-symbol under rutan, så att det syns att den inte är utvecklad.
   - **Rekommenderad form:** en preventiv barriär sitter på vägen från orsaken till topphändelsen (*"X not stopped"* = X OCH barriären fallerar; under en OCH-grind är den bara ett input till), en reaktiv barriär i konsekvensens OCH, och varje barriär utvecklas till sätten den fallerar på. Preventiva och reaktiva barriärer ritas likadant.
   - **Tips i stället för fel:** där analysen avviker från den rekommenderade formen visar Results-vyn ett tips (*Hints*, beslut 19). Fel ges bara för det som inte går att räkna på eller som är motsägelsefullt (barriär på topphändelsen eller en konsekvens, okänd status, `after` som saknas eller går i cirkel).
   - **Länk och status:** `ref` är id:t i barriärbiblioteket och får saknas tills barriären är länkad. Statusfärgen (`background.success`, `background.warning`, `background.error`; okänd = `background.sunken` med streckad kant) och bokstaven I/P/N/? i hörnet visas på alla barriärer, så att färgen aldrig är enda ledtråden; utan länk visas bokstaven utan kedjan.
   - Länk och status redigeras i Barriers-tabellen (18) eller med högerklick på händelsen (beslut 19).
7. **Länkar** pekar från en barriär (mellanhändelse) till barriären i biblioteket (`barrier.ref`), inte på ett diagram. Klick på länken visar förekomsterna; finns bara en annan hoppar verktyget dit. Högerklick ger *Show links*. *Granskat 2026-12-10: avvaktar.* Funktionen finns i prototypen men utvecklas inte vidare förrän hfa-hub finns, eftersom det är oklart hur länkarna ska fungera mellan verktygen. Den finns kvar i prototypen för utvärdering och test.
8. **Upprepade händelser** är samma händelse (samma id i `events`). En textändring gäller alla och ger en varning. Beräkningen räknar dem inte som oberoende. *Granskat 2026-12-10: beskrivningen gäller, men vidare utveckling i applikationen avvaktar. Funktionen finns kvar i prototypen för utvärdering och test.*
   - **Så läggs en upprepad händelse in:** högerklicka på grinden där händelsen ska in igen och välj *Add existing input…* och händelsen. Den nya förekomsten pekar på samma id; ingen kopia skapas.
   - **Så beter den sig:** alla förekomster visar samma text, typ och sannolikhet, och har pilar och antal nere till höger. Ändras något på en förekomst (i diagrammet eller i Events-tabellen, där händelsen är en rad) gäller det alla, och en textändring ger en varning med antalet. Att ta bort en förekomst tar bara bort den, och den sista tar bort händelsen. I beräkningen är händelsen en och samma variabel: snittmängderna minimeras över den, och sannolikheten räknas exakt med Shannon-expansion (upp till 16 upprepade händelser, annars visas ingen sannolikhet).
9. **Kvantifiering** är valfri. Med sannolikhet på alla grund- och outvecklade händelser visas exakta sannolikheter (Shannon-expansion över de upprepade händelserna); annars är analysen kvalitativ. Minimala snittmängder för topphändelsen visas alltid. *Granskat 2026-12-10: gäller men ska verifieras och granskas* (avsnitt 4).
10. **Filformat:** egen JSON (`format: "hfa-feta"`, version 2) med `$comment` först (4.15). *Granskat 2026-12-10: gäller.* Version 2 (2026-12-10) har `barrier: {ref?, status}` på mellanhändelserna och på händelserna i `events` (en barriär som inte är utvecklad än), och `after` på en konsekvens som följer en annan (beslut 19). Ändringarna samma dag är tillägg och lättnader, så versionen förblir 2 (den var inte släppt). En fil i version 1 öppnas oförändrad, med sina barriärer på händelserna.
11. **Layout som i STPA och HTA:** tre kolumner under titelraden. Diagrammet till vänster, vyerna **▾ Events**, **▾ Barriers** och **▾ Results** i mitten (de fälls ihop med ▾ och valet sparas, 4.12) och AI-panelen till höger, med dragfält mellan kolumnerna (17). *Granskat 2026-12-10: testas.*
   - **Anmärkning, att dölja kolumner (förslag, byggs inte än):** det kan behövas ett sätt att dölja kolumner för att ge diagrammet hela bredden, som panelerna i VS Code. Förslag med samma kortkommandon som där: **Ctrl/⌘+B** visar och döljer mittkolumnen (som *Primary Side Bar*), **Ctrl/⌘+Alt+B** (⌘+⌥+B) AI-panelen (som *Secondary Side Bar*; *A* fungerar redan) och **Ctrl/⌘+K Z** bara diagrammet (som *Zen Mode*), där Esc Esc går tillbaka. Valet sparas i webbläsaren. Ctrl+B öppnar bokmärken i Firefox och måste fångas av sidan. Gäller i så fall alla verktyg (4.12).
12. **AI-panelen** är den gemensamma panelen (`ai-assist.js`) med titeln *FETA analysis* och konfigurationen i `scripts/feta-ai.js`. Med varje fråga går analysen, de minimala snittmängderna och sannolikheterna, och den valda händelsen som scope. Systemprompten stöttar formuleringen "Barriär X fallerar" och säger att AI:n aldrig hittar på sannolikheter, bara föreslår dem med angiven källa (t.ex. RARA). Förslag är en patch (`remove`, `events`, `set`, `add`, `consequences`) eller en hel analys, och tillämpas genom samma kontroll som en öppnad fil, som ett steg som kan ångras. En barriär sätts med `set` på en mellanhändelse eller i `events` på ett löv (beslut 6), och en följdkonsekvens med `after`. Systemprompten beskriver den **rekommenderade strukturen, som vägledning och inte regler** (2026-12-10): AI:n följer den när den bygger en analys från grunden (preventiva barriärer som *"X not stopped"* = orsaken OCH barriären fallerar, varje konsekvens OCH av topphändelsen och de reaktiva barriärerna, varje barriär utvecklad), föreslår den för användarens egen analys utan att tvinga fram den, och frågar innan den utvecklar en barriär. Verktygets tips (beslut 19) följer med i kontexten. *Granskat 2026-12-10: behålls som den är.*
13. **New och Open…** frågar som i de andra verktygen (*Cancel*, *Don't save*, *Save*), och New rensar AI-samtalet. *Granskat 2026-12-10: gäller.*
14. **Markering och navigering som i HTA** (designprinciperna 5.3 och 5.11, 2026-12-07): indikeringen (musen eller pilarna) har `shadow.hovered`, valet `shadow.selected`, båda utan märkesfärg. Ett klick eller Ctrl/⌘+Enter väljer, Enter eller F2 redigerar texten, och musen startar aldrig redigering (inget dubbelklick). Enter bekräftar och väljer, Esc ångrar och lämnar bara indikeringen. Under redigering har händelsen ingen skugga. Grinden och symbolen hör till händelsen: de får samma indikering och val (skuggan och glorian, som pilarna i STPA), och ett klick eller en hovring på dem gäller händelsen. I Penpot-filen FETA är grindarna, symbolerna och händelserutorna varianter med `State` = Unselected, Hovered och Selected, som Task, Card och Barrier i HFA DS.
15. **Mittkolumnen fyller höjden:** Events tar den höjd den behöver, Results fyller resten och rullar inuti, så att långa listor med snittmängder aldrig går utanför panelen.
16. **Events-tabellen ersätter Event-formuläret** (2026-12-08, ritad i Penpot först), som TTA-tabellen i HTA och strukturtabellerna i STPA. En rad per orsak (löv) i `events`, i id-ordning, med kolumnerna Id, Text, Kind, Probability och Barrier. Barrier (2026-12-11) gör en orsak till en barriär som inte är utvecklad än: Enter, välj status med pilarna, Enter; *no* gör den till en orsak igen. Så går det med tangentbordet på samma sätt som i STPA:s tabeller (5.9), utan högerklicksmenyn. Länken till barriärbiblioteket sätts i Barriers-tabellen (18). En upprepad händelse är en rad. För en husfelhändelse visar Probability om villkoret gäller (*yes (on)* eller *no (off)*). Så syns alla sannolikheter samtidigt, och tomma celler visar vad som saknas för en kvantitativ analys.
    - **Grindhändelserna** (topphändelsen, mellanhändelserna och konsekvenserna) och överföringarna är inga rader i Events; mellanhändelserna är rader i Barriers (18). Text redigeras också i diagrammet (Enter eller F2), grinden byts med O, och en befintlig händelse eller en överföring läggs till som ingång med högerklick, *Add existing input…*.
    - **Tabellen följer 5.9:** valet delas med diagrammet, och tabellen är ett Tab-steg. Pilarna flyttar mellan cellerna, och ↑/↓ till en annan rad väljer den händelsen i diagrammet (dess första förekomst) medan fokus stannar i tabellen. Enter eller F2 redigerar cellen, liksom att börja skriva. Enter sparar, Esc ångrar och Tab sparar och går vidare. Esc utan pågående redigering går tillbaka till diagrammet med indikeringen på den valda händelsen. Varje sparad cell är ett steg som kan ångras.
    - **Valda raden** har `background.info` i alla celler, som TTA Row. Id kan inte redigeras.
17. **Dragfält mellan kolumnerna** (4.11): ett mellan diagrammet och mittkolumnen och ett mellan mittkolumnen och AI-panelen. Fältet är 16 px med en 4 px rundad stapel i `background.info`. Dra med musen, eller ge fältet fokus och tryck ←/→ (40 px per tryck). Fälten har `role="separator"`, och bredderna sparas i webbläsaren. Fältet vid AI-panelen är den gemensamma panelens eget (`ai-resize`), med 4.11-utseendet i FETA; den gemensamma koden ändras inte. Standardbredderna: mittkolumnen 452 px, AI-panelen 440 px.
18. **Barriers-tabellen** (2026-12-10), vyn **▾ Barriers** mellan Events och Results: en rad per händelse som är markerad som barriär (beslut 6), löv eller mellanhändelse, i id-ordning, med kolumnerna Id, Text, Side (*preventive* på orsakssidan, *reactive* på konsekvenssidan; följer av var barriären står och kan inte redigeras), Form (*basic event* för en barriär som inte är utvecklad, *developed* för en mellanhändelse), Barrier (id i barriärbiblioteket; tomt tills den är länkad) och Status. Den fungerar som Events-tabellen (16): valet delas med diagrammet, ett Tab-steg, Enter/F2 eller att skriva redigerar och varje sparad cell kan ångras. Att tömma Barrier tar bort länken men inte markeringen. Events och Barriers tar den höjd de behöver, högst 40 % av kolumnen var, och Results resten.
19. **Bygga utifrån** (2026-12-10), för att kunna bygga trädet för hand, till exempel i en workshop. Samma grundinteraktion som i HTA, Bowtie och STPA (designprinciperna 5.10 och 5.11): kommandona är Compact Buttons i Diagram-vyns rubrikrad med tangenten som understruken bokstav, de verkar på den valda händelsen, den nya händelsen väljs och dess text redigeras direkt (tom, så att id:t syns), Enter bekräftar och allt är ett ångra-steg. Bokstäverna är avstängda medan man skriver.
   - **Utåt, bredvid och inåt i stället för *Above/Below*.** Orsakerna ligger under topphändelsen och konsekvenserna över (Vertical), eller till vänster och höger (Horizontal), så *ovanför* och *nedanför* skulle betyda olika saker på de två sidorna. Allt byggs **utåt** från topphändelsen; bara G går inåt.
   - **Add <u>C</u>ause (C):** en orsak som input till den valda händelsen, utåt. Ett löv **utvecklas** då till en mellanhändelse med samma text och barriärmarkering och en ELLER-grind ("any one cause is enough"). Ett upprepat löv utvecklas inte (statusraden säger varför).
   - **Add <u>S</u>ibling (S):** en händelse av samma sort bredvid den valda, som i HTA: en barriär ger en barriär, en orsak en orsak av samma kind, en konsekvens en konsekvens med samma `after`.
   - **Add <u>G</u>ate Event (G):** ett lager inåt, mellan de valda händelserna och deras förälder, med ELLER-grind. Med flera valda syskon (Shift+klick eller Shift+Ctrl/⌘+Enter, 5.4) samlas de under det nya lagret.
   - **Add Preventive <u>B</u>arrier (B):** en barriär (ett löv märkt som barriär, status *unknown*) på vägen från den valda orsaken mot topphändelsen, som en barriär på orsakens väg i Bowtie. Under en OCH-grind blir den ett input till bredvid orsaken; under en ELLER-grind ersätts orsaken X av *"X not stopped"* = X OCH barriären fallerar. B igen lägger barriären i samma OCH. På topphändelsen är barriären gemensam för alla orsaker: en ELLER-topphändelse får sina inputs flyttade till *"Causes"*, och topphändelsen blir OCH av *"Causes"* och barriären. Med flera valda syskon gäller barriären dem alla.
   - **Add <u>R</u>eactive Barrier (R):** en barriär som input till den valda konsekvensens OCH (eller som B, inne i konsekvensens träd).
   - **Add Conse<u>q</u>uence (Q):** en konsekvens efter topphändelsen, eller efter den valda konsekvensen (en **följdkonsekvens**, eskalering, `after` i filen). En konsekvens som en annan följer ritas rak, och den följande ritas utanför den med en ledning till dess yttre sida.
   - **AND/<u>O</u>R (O)** byter grind på den valda händelsen, eller på förälderns grind när den valda är ett löv. **Delete** tar bort de valda händelserna.
   - **Grinden och typen följer av kommandot:** orsaker kombineras med ELLER, barriärer med OCH, och statusraden säger vilken grind som valdes och att O byter.
   - **En knapp är inaktiv** när kommandot inte går att använda, och verktygstipset säger varför: B på konsekvenssidan, R på orsakssidan, G på topphändelsen eller en konsekvens, och G och B för valda händelser som inte har samma förälder.
   - **Ändra typ och egenskaper på händelsen:** texten med Enter eller F2; kind och barriär (med status) i Events-tabellen (16) och länk och status i Barriers-tabellen (18), med samma tangenter som i STPA. **Högerklicksmenyn är ett försök** (2026-12-11): grind, kind, *Mark as barrier* / *Not a barrier* och status med högerklick, som också öppnas med Shift+F10 eller Meny-tangenten på Windows och Linux. Inget annat verktyg har en högerklicksmeny, och på Mac finns ingen tangent som öppnar den, så menyn utvärderas och kan tas bort; tabellerna är vägen som gäller i alla verktyg. Samma fråga finns i STPA (byta mellan styråtgärd och aktuator, återkoppling och sensor), och ett gemensamt kortkommando för alla verktyg är ett eget beslut.
   - **Tips (Hints)** i Results-vyn, i neutral färg och bara när det finns något att säga; ett klick väljer händelsen: en barriär som inte är utvecklad, en utvecklad barriär utan länk till biblioteket, en barriär direkt under en ELLER-grind med flera inputs, och en konsekvens utan reaktiv barriär.
   - **Workshop-exempel med bara tangenter:** skriv topphändelsen, Enter; C "Pump fails", Enter; S "Valve fails", Enter; välj "Pump fails", B "Standby pump fails", Enter (ger *Pump fails not stopped*); Q "Flooding", Enter; R "Drainage fails", Enter; välj "Flooding", Q "Equipment damage", Enter.
   - **Penpot:** kommandoraden ritas i boarden *FETA Application* i filen FETA, med instanser av *Compact Button* med *Key* från HFA DS, som Bowtie, HTA och STPA har sina rader i respektive verktygsfil.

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
  Scenario: En orsak läggs till under den valda händelsen
    Given en mellanhändelse är vald
    When användaren trycker C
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
    Given en barriär som är länkad och en orsak som förekommer två gånger
    Then id står uppe till vänster och länken nere till vänster på barriären
    And "2" står nere till höger på orsaken

  @FETA-CORNER-2
  Scenario: Statusfärg och bokstav
    Given en barriär länkad med status partly
    Then rutan har fyllnaden background.warning och länken visar P
    And en orsak har ingen statusfyllnad

  @FETA-CORNER-3
  Scenario: Rundade hörn på orsaker och konsekvenser, raka på barriärer
    Then konsekvenserna och orsakerna (grund-, outvecklade och hus-händelser som inte är barriärer) har rundade hörn
    And topphändelsen och barriärerna har raka hörn
    And id:t på en konsekvens står minst 12 px från kanten

  @FETA-CORNER-4
  Scenario: Preventiva och reaktiva barriärer ritas likadant, och orsaker är aldrig barriärer
    Given exemplet med den preventiva barriären G1 och den reaktiva G2
    Then G1 och G2 har samma kant, hörn och länkhörn
    And ingen orsak har statusfyllnad eller länk
```

### FETA-LAYOUT: utritning

```gherkin
Feature: Kompakt utritning
  @FETA-LAYOUT-1
  Scenario: Exemplet ritas kompakt i båda orienteringarna
    Given exemplet är öppet
    Then avståndet mellan två rutor på samma nivå är högst 16 px
    And avståndet mellan två nivåer är högst 64 px
    And diagrammets yta är högst 80 % av ytan med avstånden från 2026-12-08, vertikalt och horisontellt
```

### FETA-LINK: länkar

```gherkin
Feature: Länkar till barriären
  @FETA-LINK-1
  Scenario: En annan förekomst ger ett direkt hopp
    Given samma barriär i biblioteket är länkad från två mellanhändelser
    When användaren klickar på länken på den ena
    Then den andra är vald

  @FETA-LINK-2
  Scenario: Högerklick visar länkarna
    When användaren högerklickar på en länkad barriär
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
    Given exemplet, där E5 (Power loss) finns både under G1 och under G2
    Then C1 har sannolikheten 0,01 × (0,05 + 0,95 × 0,1 × 0,001) och inte produkten av sidornas sannolikheter
    And topphändelsens minimala snittmängder är {E1, E2} och {E1, E5}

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

  @FETA-FILE-3
  Scenario: En barriär på ett löv öppnas
    When användaren öppnar en fil i version 2 där en händelse i events har barrier med bara status
    Then filen öppnas och händelsen ritas som en barriär
    When filen i stället har version 1 och en barriär med ref på händelsen
    Then den öppnas som version 2 med barriären kvar

  @FETA-FILE-4
  Scenario: Det som inte går ihop öppnas inte
    When användaren öppnar en fil med barrier på topphändelsen, med after som pekar på en konsekvens som inte finns, eller med after som går i cirkel
    Then filen öppnas inte, meddelandet säger varför och analysen som var öppen är kvar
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
  Scenario: En rad per orsak
    Given exemplet är öppet
    Then Events-tabellen har raderna E1 till E5 i den ordningen och kolumnerna Id, Text, Kind och Probability
    And E5, som förekommer två gånger, är en rad
    And TE, G1, G2, C1 och C2 är inga rader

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

### FETA-TABLE-8: barriär i Events-tabellen

```gherkin
Feature: Barriär i Events-tabellen
  @FETA-TABLE-8
  Scenario: En orsak blir en barriär med bara tangentbordet
    Given den aktiva cellen är Kind på raden E1
    When användaren trycker → två gånger, Enter, väljer partly implemented och trycker Enter
    Then E1 är en barriär med status partly, ritas som en barriär och har en rad i Barriers-tabellen
    When användaren väljer no i samma cell
    Then E1 är en orsak igen, och Ctrl/⌘+Z gör den till barriär igen
```

### FETA-BARRIER: Barriers-tabellen

```gherkin
Feature: Barriers-tabellen
  @FETA-BARRIER-1
  Scenario: En rad per barriär, med sida och form
    Given exemplet är öppet
    Then Barriers-tabellen har raderna G1 (preventive, developed) och G2 (reactive)
    When användaren väljer G2 i diagrammet
    Then raden G2 är vald, och ett klick på raden G1 väljer G1 i diagrammet
    When användaren markerar orsaken E1 som barriär med högerklick
    Then raden E1 finns med formen basic event och status unknown

  @FETA-BARRIER-2
  Scenario: Länk och status redigeras i tabellen
    When användaren sätter Status för G1 till implemented
    Then G1 fylls med background.success
    When användaren tömmer Barrier för G2
    Then G2 har ingen länk men är fortfarande en barriär med sin status, och Ctrl/⌘+Z ger tillbaka länken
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

### FETA-ADD: bygga utifrån

**Kommandona i Diagram-vyns rubrikrad verkar på den valda händelsen och bygger utåt från topphändelsen (beslut 19). Den nya händelsen väljs och dess text redigeras direkt; allt är ett ångra-steg.**

```gherkin
Feature: Bygga utifrån
  Background:
    Given exemplet är öppet: TE = OCH(E1, E3, G1), G1 = ELLER(E2, E5), C1 = OCH(TE, G2), G2 = ELLER(E5, E4), och C2

  @FETA-ADD-1
  Scenario: Rubrikraden har kommandona med understruken tangent
    Then rubrikraden visar Add Cause, Add Sibling, Add Gate Event, Add Preventive Barrier, Add Reactive Barrier, Add Consequence och AND/OR
    And tangenterna C, S, G, B, R, Q och O är understrukna och står i aria-keyshortcuts

  @FETA-ADD-2
  Scenario: C lägger till en orsak utåt
    Given topphändelsen är vald
    When användaren trycker C
    Then en ny orsak är input till topphändelsen, är vald och har ett tomt textfält med fokus
    When användaren skriver "Pump fails" och trycker Enter
    Then orsaken heter "Pump fails" och är vald

  @FETA-ADD-3
  Scenario: Knapparna och tangenterna gör samma sak
    Given G1 är vald
    When användaren klickar Add Cause och sedan trycker C
    Then G1 har två nya inputs

  @FETA-ADD-4
  Scenario: En lista skrivs med tangentbordet
    Given topphändelsen är vald
    When användaren trycker C, skriver "Pump fails", Enter, S, "Valve fails", Enter, S, "Pipe breaks", Enter
    Then topphändelsen har de tre nya orsakerna i den ordningen

  @FETA-ADD-5
  Scenario: C på ett löv utvecklar det
    Given E1 är vald
    When användaren trycker C
    Then E1 är ersatt av mellanhändelsen G3 med samma text och en ELLER-grind, med den nya orsaken som input
    And Ctrl/⌘+Z tar bort både texten och tillägget, ett steg vardera
    When E5, som förekommer två gånger, är vald
    Then Add Cause är inaktiv och C säger varför

  @FETA-ADD-6
  Scenario: G lägger in ett lager inåt
    Given E2 under G1 är vald
    When användaren trycker G
    Then G1 har den nya mellanhändelsen G3 med E2 som input
    When E2 och E5 är valda med Shift+klick och användaren trycker G
    Then G1 har bara G3, med E2 och E5 som inputs
    And G är inaktiv för valda händelser med olika föräldrar

  @FETA-ADD-7
  Scenario: B sätter en preventiv barriär på vägen
    Given E1 under topphändelsens OCH är vald
    When användaren trycker B
    Then barriären är ett input till topphändelsen direkt efter E1, märkt som barriär med status unknown
    When E2 under G1:s ELLER är vald och användaren trycker B
    Then E2 är ersatt av "Detector fails not stopped" = OCH(E2, barriären)
    When E2 är vald igen och användaren trycker B
    Then den nya barriären läggs i samma OCH

  @FETA-ADD-8
  Scenario: B på topphändelsen ger en barriär för alla orsaker
    Given topphändelsen har en ELLER-grind och är vald
    When användaren trycker B
    Then topphändelsen är OCH av "Causes" (ELLER över de tidigare inputs) och barriären

  @FETA-ADD-9
  Scenario: R lägger till en reaktiv barriär, och B och R gäller var sin sida
    Given C2 är vald
    Then Add Preventive Barrier är inaktiv
    When användaren trycker R och skriver "Alarm fails"
    Then C2 har barriären som input
    When topphändelsen är vald
    Then Add Reactive Barrier är inaktiv och R säger varför

  @FETA-ADD-10
  Scenario: Q på en konsekvens ger en följdkonsekvens
    Given C1 är vald
    When användaren trycker Q och skriver "Equipment damage"
    Then C3 har after C1, ligger utanför C1 och har rundade hörn, medan C1 ritas rak
    And sannolikheten för C3 är sannolikheten för C1
    When topphändelsen är vald och användaren trycker Q
    Then den nya konsekvensen följer topphändelsen

  @FETA-ADD-11
  Scenario: Bokstavstangenterna är avstängda medan man skriver
    Given texten i G1 redigeras
    When användaren skriver "cbrqsgo" och trycker Enter
    Then G1 heter "cbrqsgo" och inget har lagts till
```

### FETA-HINT: tips

**Results-vyn visar tips där analysen avviker från den rekommenderade formen (beslut 6 och 19). De är råd, inte fel, och ett klick väljer händelsen.**

```gherkin
Feature: Tips
  @FETA-HINT-1
  Scenario: En konsekvens utan reaktiv barriär
    Given exemplet är öppet
    Then Results visar "C2 follows the top event with no reactive barrier"
    When användaren klickar på tipset
    Then C2 är vald

  @FETA-HINT-2
  Scenario: En barriär som inte är utvecklad
    When användaren lägger till en reaktiv barriär på C2
    Then Results visar att barriären inte är utvecklad, och tipset om C2 är borta

  @FETA-HINT-3
  Scenario: En barriär ensam under en ELLER-grind
    When användaren markerar E2 under G1:s ELLER som barriär
    Then Results visar att E2 är input till ELLER-grinden i G1 och att O byter

  @FETA-HINT-4
  Scenario: En utvecklad barriär utan länk
    When länken på G1 tas bort
    Then Results visar att G1 inte är länkad till barriärbiblioteket
```

### FETA-PROP: ändra på händelsen

```gherkin
Feature: Typ och egenskaper på händelsen
  @FETA-PROP-1
  Scenario: Högerklick ändrar kind, grind, barriärmarkering och status
    When användaren högerklickar E4 och väljer Condition (house)
    Then E4 är en hus-händelse som gäller
    When användaren högerklickar E4 och väljer AND under Gate of G2
    Then G2 har en OCH-grind
    When användaren markerar E1 som barriär och väljer Status: partly implemented
    Then E1 har status partly, statusfyllnad och raka hörn
    When E1 är vald och användaren trycker Shift+F10
    Then samma meny öppnas med fokus, och Not a barrier tar bort markeringen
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
