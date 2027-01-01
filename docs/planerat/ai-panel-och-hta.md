# Planerat: AI-panelen och TTA-tabellen

Det som är kvar av [designprinciper.md](../designprinciper.md) 1.6 och 1.7 efter det som är byggt. Flyttat hit 2027-01-01.

## Valbar bildstorlek i AI-panelen

I dag skalas en bild alltid till högst 1 568 px på längsta sidan ([arkitektur.md](../arkitektur.md), avsnitt 7). Planen var:

- **Bildstorlek: standard efter Gemma 4, högre i Settings.** Gränsen anges som yta i megapixel, eftersom modellerna räknar så. Standard är **0,65 megapixel**, vilket motsvarar Gemma 4:s standardbudget på 280 bildtoken (patchar på 16 px, sammanslagna 3 × 3); en större bild skalas ändå ned till den storleken av en server med standardinställning. Under **Settings** kan användaren välja ett högre värde när detaljer behövs, till exempel handskrift på en whiteboard:

  | Värde | Motsvarar |
  |---|---|
  | 0,65 MP (standard) | Gemma 4, standardbudget 280 bildtoken. Ungefär 1 070 × 600 px i 16:9. |
  | 2,6 MP | Gemma 4, högsta budget 1 120 bildtoken, om servern är inställd på det |
  | 3,75 MP | Claude från Opus 4.7, Sonnet 5 och senare: högst 2 576 px på längsta sidan |

  Längsta sidan begränsas alltid till 2 576 px, eftersom ingen av modellerna har nytta av mer. Ett högre värde ger fler bildtoken och högre kostnad per fråga.

## Mallar för TTA-kolumner

- **Mallar som utgångspunkt.** Ett val som "HEI (HRA)" eller "Underlag till STPA" fyller i kolumnerna på en gång. Mallen är bara en start; analysen kan ändras efteråt.
- Mallarna läggs som JSON i hfa-hta under `data/` och fyller i `meta.columns` och kolumnernas beskrivningar.
