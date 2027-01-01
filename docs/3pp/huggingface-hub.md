# huggingface_hub

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

**Samlad bedömning: Ej kontrollerat** (2027-01-01)

| | |
|---|---|
| Typ | bibliotek |
| Används till | hfa-ds: publicerar Hugging Face Space (scripts/hf-space/deploy.py). |
| Version | 2.9.0 |

| Villkor | Bedömning | Underlag |
|---|---|---|
| Livslängd | Uppfyllt | Finns sedan 2020. Senaste aktivitet 2026-12-30. |
| Support och community | Ej kontrollerat | Uppgifterna kunde inte hämtas. |
| Licens | Uppfyllt | Apache Software License. Tillåtande licens, licenstexten ska följa med vid spridning. |
| Säkerhet | Uppfyllt | Inga kända sårbarheter i 2.9.0. |
| Utbytbarhet | Uppfyllt | Används på en plats. En Space är ett git-repo och kan uppdateras med git. |

## Att tänka på

Installeras utan fast version i deploy-hf-space.yml, så samma körning kan ge olika version.

## Hittat i

- `hfa-ds/.github/workflows/deploy-hf-space.yml`
