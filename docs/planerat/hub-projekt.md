# Planerat: projekt och källbibliotek i HFA Hub

Flyttat hit 2027-01-01 från [design-hub.md](../design-hub.md), avsnitt 3. Numreringen är kvar. Inget är byggt.

## 3. Projekt och källbibliotek (planerat)

Hubben byggs ut så att den kan öppna ett projekt. Den förblir en sida utan server (arkitekturen, avsnitt 1).

**Beslut (2026-12-10).** Projekten följer samma regler som Bowties projektläge, som står i [planerat/projekt-och-lankar.md](projekt-och-lankar.md):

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

**Öppet:** hur hubben ser ut med ett projekt öppet. Det ritas i Penpot innan något byggs.
