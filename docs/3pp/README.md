# Tredjepartsverktyg (3PP)

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

Senaste granskning: 2027-01-01. Hittade i koden i de sju hfa-repona och bedömda mot villkoren livslängd, support och community, licens, säkerhet och utbytbarhet (planerad serverarkitektur, avsnitt 6.3). Villkoren vägs ihop. Den samlade bedömningen visar det sämsta villkoret och är ett underlag för beslut, inte ett godkännande.

| Verktyg | Typ | Samlad | Livslängd | Support | Licens | Säkerhet | Utbytbarhet |
|---|---|---|---|---|---|---|---|
| [esbuild](esbuild.md) | byggverktyg | **Inte uppfyllt** | Uppfyllt | Att bevaka | Uppfyllt | Inte uppfyllt | Uppfyllt |
| [Node.js](nodejs.md) | körmiljö | **Inte uppfyllt** | Inte uppfyllt | Ej kontrollerat | Uppfyllt | Ej kontrollerat | Uppfyllt |
| [Vitest](vitest.md) | testverktyg | **Inte uppfyllt** | Uppfyllt | Uppfyllt | Uppfyllt | Inte uppfyllt | Uppfyllt |
| [Claude Code](claude-code.md) | utvecklingsverktyg | **Att bevaka** | Att bevaka | Uppfyllt | Att bevaka | Uppfyllt | Uppfyllt |
| [GitHub (repon, Actions, Codespaces)](github.md) | tjänst/utvecklingsmiljö | **Att bevaka** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Att bevaka |
| [Mermaid](mermaid.md) | bibliotek | **Att bevaka** | Uppfyllt | Uppfyllt | Uppfyllt | Uppfyllt | Att bevaka |
| [penpot-mcp (PyPI)](penpot-mcp-pypi.md) | utvecklingsverktyg | **Att bevaka** | Att bevaka | Ej kontrollerat | Uppfyllt | Uppfyllt | Uppfyllt |
| [Playwright](playwright.md) | testverktyg | **Att bevaka** | Uppfyllt | Uppfyllt | Uppfyllt | Uppfyllt | Att bevaka |
| [TypeScript](typescript.md) | utvecklingsverktyg | **Att bevaka** | Uppfyllt | Uppfyllt | Uppfyllt | Uppfyllt | Att bevaka |
| [actions/cache](actions-cache.md) | CI-steg | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [actions/checkout](actions-checkout.md) | CI-steg | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [actions/setup-node](actions-setup-node.md) | CI-steg | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [actions/setup-python](actions-setup-python.md) | CI-steg | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [actions/upload-artifact](actions-upload-artifact.md) | CI-steg | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [Anthropic Claude API](anthropic-api.md) | tjänst/API | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [gitleaks](gitleaks.md) | säkerhetsverktyg | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [Google Gemini API](gemini-api.md) | tjänst/API | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [Hugging Face (Inference Providers och Spaces)](huggingface.md) | tjänst/API | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [huggingface_hub](huggingface-hub.md) | bibliotek | **Ej kontrollerat** | Uppfyllt | Ej kontrollerat | Uppfyllt | Uppfyllt | Uppfyllt |
| [Ollama (lokal modell)](ollama.md) | körmiljö | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Uppfyllt | Ej kontrollerat | Uppfyllt |
| [Penpot och Penpot MCP](penpot.md) | tjänst/utvecklingsmiljö | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Ej kontrollerat | Uppfyllt |
| [Python](python.md) | körmiljö | **Ej kontrollerat** | Ej kontrollerat | Ej kontrollerat | Uppfyllt | Ej kontrollerat | Uppfyllt |
| [tsup](tsup.md) | byggverktyg | **Uppfyllt** | Uppfyllt | Uppfyllt | Uppfyllt | Uppfyllt | Uppfyllt |

Indirekta npm-beroenden: [npm-paket.md](npm-paket.md).

## Så körs granskningen

- Automatiskt: arbetsflödet `3pp-review.yml` den första varje månad, för hand från Actions, och när registret eller beroendena ändras i en PR.
- För hand: `npm run review:3pp` (repona bredvid varandra). `npm run check:3pp` fallerar om koden använder något som inte finns i registret.
- Bedömningsgränser: ingen aktivitet på ett år ger "Att bevaka", två år "Inte uppfyllt". En enda underhållare, eller en licens utanför de tillåtande, ger "Att bevaka".
- Källor: npm, PyPI, GitHub, OSV och Node.js släppschema. Går en källa inte att nå behålls förra värdet i `fakta.json`.
