# Penpot och Penpot MCP

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

**Samlad bedömning: Ej kontrollerat** (2027-01-01)

| | |
|---|---|
| Typ | tjänst/utvecklingsmiljö |
| Används till | Design och tokens. MCP-anslutning i hfa-ds/.mcp.json och STPA workbench. |
| Version | – |

| Villkor | Bedömning | Underlag |
|---|---|---|
| Livslängd | Ej kontrollerat | Uppgifterna kunde inte hämtas. |
| Support och community | Ej kontrollerat | Uppgifterna kunde inte hämtas. |
| Licens | Ej kontrollerat | Användarvillkoren är inte granskade: https://penpot.app/terms |
| Säkerhet | Ej kontrollerat | Sårbarhetsdatabasen kunde inte nås eller saknar verktyget. |
| Utbytbarhet | Uppfyllt | Öppen källkod, kan driftas själv. Tokens finns som JSON i tokens.json. |

## Att tänka på

Användarens token står i adressen till MCP-servern.

## Hittat i

- `hfa-ds/.claude/settings.json`
- `hfa-ds/.mcp.json`
- `hfa-hta/mcp-config.template.json`
- `hfa-stpa/workbench/penpot-relay.mjs`
