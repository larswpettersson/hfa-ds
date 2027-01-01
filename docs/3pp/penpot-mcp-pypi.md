# penpot-mcp (PyPI)

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

**Samlad bedömning: Att bevaka** (2027-01-01)

| | |
|---|---|
| Typ | utvecklingsverktyg |
| Används till | hfa-hta/mcp-config.template.json: mall för att nå Penpot från en AI-klient. |
| Version | 0.1.2 |

| Villkor | Bedömning | Underlag |
|---|---|---|
| Livslängd | Att bevaka | Finns sedan 2025. Senaste aktivitet 2025-06-29. |
| Support och community | Ej kontrollerat | Uppgifterna kunde inte hämtas. |
| Licens | Uppfyllt | MIT. Tillåtande licens, licenstexten ska följa med vid spridning. |
| Säkerhet | Uppfyllt | Inga kända sårbarheter i 0.1.2. |
| Utbytbarhet | Uppfyllt | Penpots egen MCP-server används redan i hfa-ds/.mcp.json. |

## Att tänka på

Inte Penpots egen server. Körs med uvx utan fast version och får en Penpot-token. Förslag: ta bort mallen eller peka på den officiella servern.

## Hittat i

- `hfa-hta/mcp-config.template.json`
