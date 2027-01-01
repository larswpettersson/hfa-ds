# Mermaid

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

**Samlad bedömning: Att bevaka** (2027-01-01)

| | |
|---|---|
| Typ | bibliotek |
| Används till | hfa-stpa/mermaid-stpa: ritar STPA-diagram. Bäddas in i demo/index.offline.html. |
| Version | 12.2.0 (senaste 13.0.0) |

| Villkor | Bedömning | Underlag |
|---|---|---|
| Livslängd | Uppfyllt | Finns sedan 2014. Senaste aktivitet 2027-01-01. |
| Support och community | Uppfyllt | 362 bidragsgivare på GitHub, 5 underhållare på npm. |
| Licens | Uppfyllt | MIT. Tillåtande licens, licenstexten ska följa med vid spridning. |
| Säkerhet | Uppfyllt | Inga kända sårbarheter i 12.2.0. |
| Utbytbarhet | Att bevaka | Diagrammen skrivs som text, men stpa-syntaxen är ett eget tillägg som bara Mermaid kan läsa. |

## Att tänka på

build-offline.mjs bygger med legalComments: 'none', så licenstexterna följer inte med i den inbäddade filen. MIT kräver att de gör det. Säkerhetsraden gäller bara Mermaid självt. Indirekta paket som bäddas in, till exempel DOMPurify, står i npm-paket.md.

## Hittat i

- `hfa-stpa/mermaid-stpa/package.json`
