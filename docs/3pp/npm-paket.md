# Alla npm-paket i låsfilerna

<!-- Skapas av scripts/3pp/review.mjs. -->

253 paket i hfa-ds och hfa-stpa/mermaid-stpa, även indirekta beroenden (2027-01-01). Inget av dem följer med i verktygen utom de som Mermaid bäddar in i offlinedemon.

## Kända sårbarheter

| Paket | Allvar | Råd |
|---|---|---|
| @vitest/mocker | moderate | https://github.com/advisories/GHSA-82fw-gwwq-j7x9 |
| @vitest/mocker | moderate | https://github.com/advisories/GHSA-qxg6-89mg-rqv8 |
| dompurify | moderate | https://github.com/advisories/GHSA-qm7q-q8h9-jg8q |
| dompurify | high | https://github.com/advisories/GHSA-hrxw-jjj6-2g2j |
| es-toolkit | high | https://github.com/advisories/GHSA-mc5p-3gj7-h877 |
| esbuild | low | https://github.com/advisories/GHSA-g7r4-m6w7-qqqr |
| tinypool | critical | https://github.com/advisories/GHSA-5gmw-xhrv-c9v3 |
| tinypool | critical | https://github.com/advisories/GHSA-85c8-ppgw-ccpr |
| vite | critical | https://github.com/advisories/GHSA-p4f5-76q4-ffq7 |
| vitest | moderate | https://github.com/advisories/GHSA-82fw-gwwq-j7x9 |

## Licenser att titta på

| Paket | Licens |
|---|---|
| dompurify 3.4.17 | (MPL-2.0 OR Apache-2.0) |
| elkjs 0.9.3 | EPL-2.0 |
| khroma 2.1.0 | saknas i låsfilen |
