# Design: HFA Hub

**Status:** startsidan är byggd (2026-11-17) i [hfa-hub](https://github.com/larswpettersson/hfa-hub). Projekt och källbibliotek är en planerad utbyggnad (beslutat 2026-11-18, samordnat med Bowties projektläge 2026-12-10), inte byggd eller ritad. Engelsk version: [design-hub.en.md](design-hub.en.md).

De generella reglerna står i designprinciperna ([4.9 Pill](designprinciper.md), [4.10 titelraden](designprinciper.md), [3.3 ytlager](designprinciper.md), [5.3 indikering](designprinciper.md) och [1.8 spårbarhet](designprinciper.md)). Det här dokumentet beskriver det som gäller för hubben. Samma mönster som [design-stpa.md](design-stpa.md), [design-hta.md](design-hta.md) och [design-bowtie.md](design-bowtie.md).

## 1. Mål

Hubben är ingången till HFA-verktygen: en sida som visar vilka verktyg som finns och öppnar dem. Med tiden blir den också platsen där ett projekts källmaterial samlas, så att det som AI-panelen för in i flera modeller går att spåra tillbaka till samma källor (1.8).

## 2. Startsidan (byggd)

1. **En fil.** `index.html` innehåller markup, CSS och några rader skript för temat. Inget byggsteg och inga anrop till nätet.
2. **Ett kort per verktyg:** namn, metod, en mening om vad verktyget gör och en *Pill* med status. Hela kortet öppnar verktyget. Knappen *One-file version* öppnar den fristående offlinefilen.
3. **RBD visas utan länk** med statusen *Not runnable yet*, tills verktyget är körbart.
4. **Relativa länkar** (`../hfa-hta/HTA.html` och så vidare), så att sidan fungerar på GitHub Pages och från `file://` när repona ligger i mappar bredvid varandra.
5. **Titelraden** har bara appnamnet och Theme. Hubben har inget dokument att skapa, öppna, spara eller ångra (undantaget i 4.10).
6. **Ytor och indikering.** Sidan är `background.base`, titelraden och korten `background.elevated` med kant. Ett kort under musen får `shadow.hovered`, och ett kort med tangentbordsfokus får `shadow.selected`.
7. **Det enda som sparas** är det valda temat (`localStorage`, nyckeln `hfa-hub:theme`).

Färgerna är handskrivna kopior av `tokens.json`, som i de andra verktygen. Testerna i `tests/hub/` och `tests/shared/` kontrollerar sidan.

## 3. Projekt och källbibliotek (planerat)

Hubben byggs ut så att den kan öppna ett projekt. Den förblir en sida utan server (arkitekturen, avsnitt 1).

**Beslut (2026-12-10).** Projekten följer samma regler som Bowties projektläge, som kommer som designprinciperna kapitel 6 (*Projekt och länkar mellan analyser*):

1. **Ett projekt är en mapp** med analysfiler (JSON). Varje verktyg kan öppna mappen själv; hubben öppnar samma mapp. Det finns ingen separat projektfil.
2. **Modellerna är separata filer** (beslutat 2026-11-18), så att varje modell kan öppnas och användas i sitt eget verktyg utan hubben, även som enskild fil. Länkar mellan dem är lösa referenser: målfilens namn i mappen och målelementets stabila id (`uid`).
3. **Källbiblioteket är en fil i mappen**, `kallor.json`, på samma sätt som Bowties barriärbibliotek `bibliotek.json`. Varje källa läggs in en gång och kan användas av alla modeller i projektet.
4. **Projektets standardnivå** för nya källor, *rad* eller *stycke*, står i `kallor.json`. Panelen föreslår den när en källa läggs in, och användaren kan välja den andra (1.8).
5. **Verktygen läser källbiblioteket själva** när de har projektet öppet. Spårbarheten kräver alltså inte hubben.
6. **Hubben är undantaget från regeln att en analys visas i taget.** Verktygen visar en analys i taget med länkar emellan. Hubben är platsen där projektet ses som helhet:
    - projektets analyser och källor i en översikt,
    - en källa med markeringar för de ställen som modellerna bygger på,
    - omvänd uppslagning: markera text i en källa och se vilka element i projektets alla analyser som bygger på den, med länk till elementet i sitt verktyg.

Hubben ändrar inte analyserna. Den läser mappen och öppnar verktyget för den analys som ska ändras.

**Att göra när kapitel 6 mergas:** punkten om det som inte ingår (6.7, *ingen översiktsvy med flera analyser samtidigt*) får en mening om att översikten finns i hubben, inte i verktygen. Källbiblioteket `kallor.json` läggs till bredvid `bibliotek.json` i 6.1.

**Öppet:** hur hubben ser ut med ett projekt öppet. Det ritas i Penpot innan något byggs.
