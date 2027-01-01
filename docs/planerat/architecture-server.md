# Planerat: arkitektur för HFA Hub med server

**Förslag 2027-01-01.** Bygger på [projekt-och-lankar.md](projekt-och-lankar.md), 6.9. Beslutat är att tjänsten distribueras med Kustomize och att servern är ett tillval (2027-01-01). Allt annat är förslag.

## 1. Så arbetar man fram arkitekturen

1. **Krav först.** Vad ska servern lösa, och vad får den inte förstöra?
2. **Avgör det som är dyrt att ändra** (avsnitt 8): lagring, inloggning, filformat och API.
3. **Rita** vilka delar som finns och hur ett anrop går.
4. **Bygg en tunn skiva hela vägen** (avsnitt 7) innan något byggs ut.
5. **Skriv upp varje beslut** med datum och skäl.

**Krav på servern:**

- Flera ska kunna dela ett projekt och samma kedja av bowtie-diagram.
- Nycklar till AI-tjänster ska inte behöva ligga i webbläsaren.
- Filerna ska vara oförändrade: samma `uid`, samma länkar (6.3) och byte-identiskt innehåll (6.5).
- Tjänsten ska kunna stå i det egna nätet.
- Inget byggsteg för verktygen, och ingen kod som måste underhållas på fem ställen.

## 2. Plattformen

Themats webbtjänst ([Themat](https://github.com/larswpettersson/Themat), README, *Webbtjänsten*) har redan en fungerande form för OpenShift som kan återanvändas: en container som kör en Node-server (Hono) med både de statiska filerna och `/api`, Postgres, nycklar bara på servern, `/api/health` för liveness och readiness, och en container utan root som inte skriver till disk. Themat har ännu ingen inloggning, ingen BFF och ingen Kustomize.

## 3. Delarna

En **backend for frontend (BFF)** är en tunn server som bara finns till för webbappen. Den sköter inloggningen, håller hemligheterna och skickar anropen vidare, så att JavaScript i webbläsaren aldrig ser någon token eller nyckel.

```mermaid
flowchart LR
  B["Webbläsare<br/>hub och verktyg"] -->|"samma adress, HTTPS<br/>sessionskaka"| F
  subgraph S["En tjänst (en container)"]
    F["BFF<br/>statiska sidor, inloggning, session"]
    A["Projekt-API<br/>projekt, diagram, versioner"]
    P["AI-vidarebefordran<br/>nycklar, tillåtna mål"]
    F --> A
    F --> P
  end
  F <-->|OIDC| I["Organisationens inloggning"]
  A --> D[("Postgres")]
  P --> M["AI-tjänst eller lokal modell"]
```

- **En tjänst, tre moduler.** BFF, projekt-API och AI-vidarebefordran byggs som skilda moduler i samma process. De delas upp först om något av dem behöver skalas eller användas av andra klienter.
- **Samma adress** för sidor och API. Då behövs ingen CORS, och kakan kan vara strikt.
- **Node 24 och Hono**, som i Themat men på en nyare Node (Node 22 slutar få rättningar i april 2027).

## 4. Inloggning och säkerhet

Följer [RFC 10017](https://www.rfc-editor.org/rfc/rfc10017.html), *OAuth 2.0 for Browser-Based Applications*:

- BFF:en är en *confidential client* och loggar in med OpenID Connect, *authorization code* med PKCE. Tokens stannar på servern.
- Webbläsaren får bara en sessionskaka: `__Host-Http-`-prefix, `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/`, utan `Domain`.
- Skydd mot CSRF, förslagsvis ett eget huvud som verktygen skickar med varje anrop och som servern kräver.
- AI-vidarebefordran släpper bara fram till en fast lista över mål. Innehållet i analyser loggas aldrig (som i Themat).
- **Behörighet per projekt:** läsa, ändra eller äga. Tabellen finns från början, även om alla först har allt.

**Inloggning, steg för steg:**

```mermaid
sequenceDiagram
    actor U as Användare
    participant B as Webbläsare
    participant F as BFF
    participant I as Inloggningstjänst
    U->>B: Öppnar hubben och väljer Logga in
    B->>F: Begär inloggning
    F-->>B: Skickar vidare till inloggningen (med PKCE)
    B->>I: Användaren loggar in
    I-->>B: Skickar tillbaka en engångskod
    B->>F: Lämnar koden
    F->>I: Byter koden mot tokens (klienthemlighet och PKCE)
    I-->>F: Tokens
    F-->>B: Sessionskaka, inga tokens
```

## 5. API och lagring

| Anrop | Gör |
|---|---|
| `GET /api/session` | Vem som är inloggad |
| `GET /api/projects` | Projekten som användaren får se |
| `GET /api/projects/{projekt}/files` | Filnamn och version för varje fil |
| `GET /api/projects/{projekt}/files/{namn}` | Filen som den är, med versionen i `ETag` |
| `PUT /api/projects/{projekt}/files/{namn}` | Sparar. `If-Match` med gammal version ger `412`; en ny fil skickas med `If-None-Match: *` |
| `POST /api/ai/…` | Vidarebefordrar till den valda AI-tjänsten |
| `GET /api/health` | Liveness, och readiness med `?ready=1` |

- **API:et hanterar filer, inte diagramobjekt.** `bibliotek.json` och `kallor.json` fungerar då utan nya anrop, och länkar pekar på filnamn som i dag.
- **Spara filinnehållet som text**, inte som `jsonb`. `jsonb` kastar om nycklarna, och då är filen inte längre byte-identisk.
- Vem som sparade och när står i databasen, inte i filen.

**Spara när någon annan hunnit före:**

```mermaid
sequenceDiagram
    participant A as Bowtie hos Anna
    participant S as Projekt-API
    participant B as Bowtie hos Bo
    A->>S: Hämta solkurva.json
    S-->>A: Filen, version 3
    B->>S: Hämta solkurva.json
    S-->>B: Filen, version 3
    A->>S: Spara, bygger på version 3
    S-->>A: Sparad som version 4
    B->>S: Spara, bygger på version 3
    S-->>B: 412, filen har ändrats
    Note over B: Bowtie frågar om Bo vill skriva över eller hoppa över
```

## 6. Verktygen i webbläsaren

**Status per 2027-01-01.** Allt i det här dokumentet är planerat om inget annat står här:

| Avsnitt | Beslutat | Infört |
|---|---|---|
| 6.1 Rena gränssnitt | Ja, som princip | Nej, gränssnittet finns inte |
| 6.2 Koppling till hubben | Förslag | Nej. Hubben länkar redan till verktygen |
| 6.3 3PP-villkor | Ja | Delvis: en granskning görs i `docs/3pp` (eget arbete) |
| 6.4 Storlek | Ja, som riktmärke | Offlinefilerna ligger under gränsen; inget kontrollerar det |
| 6.5 Läsbar kod | Ja | Inte kontrollerat mot koden |
| 6.6 Granskning och checksummor | Ja | Nej |
| 6.7 Säkerhetsåtgärder | Ja, att de ska planeras | Nej |

Verktygen får två sätt att lagra: **mapp** (som i dag) och **server**. I Bowtie går skarven redan vid inläsning och sparning i `scripts/bowtie-project.js` (hfa-bowtie PR 20). Serverdelen skrivs i en fil med originalet i hfa-ds och kopieras till verktygen, som AI-panelen ([arkitekturen](../arkitektur.md), avsnitt 10).

```mermaid
flowchart TB
  T["Verktyget (Bowtie först)"] --> L{"Lagring"}
  L -->|mapp| M["Lokala filer<br/>som i dag"]
  L -->|server| K["Gemensam serverdel<br/>original i hfa-ds"]
  K -->|"/api/projects"| F["BFF"]
```

AI-panelen behöver en leverantör *Server* som anropar `/api/ai`. I dag anropar den AI-tjänsterna direkt, och *Remember API keys* är ikryssad som standard.

**Servern är ett tillval** (beslutat 2027-01-01): verktygen går fortfarande att använda separat. Därför jämfördes två vägar:

| | Servern är ett tillval | Servern krävs |
|---|---|---|
| `file://`, offlinefiler och GitHub Pages | Fungerar som i dag | Försvinner som arbetssätt |
| Inloggning | Bara mot servern | För allt |
| Kod i verktygen | Två lagringssätt att testa | Ett |
| AI-nycklar | I webbläsaren utan server, på servern annars | Alltid på servern |

Tillvalet stämmer också med [arkitekturen](../arkitektur.md), avsnitt 1, som kräver att verktygen går att köra i isolerade miljöer.

### 6.1 Princip: samma verktyg fristående och i hubben

**Varje verktyg pratar med omvärlden bara genom små, tydliga gränssnitt.** Lagringen är ett, AI-panelen ett annat. Resten av verktyget vet inte om det körs från en fil eller från servern.

Lagringsgränssnittet behöver bara kunna:

| Funktion | Mapp (offline) | Server (online) |
|---|---|---|
| Lista filerna i ett projekt | Läser mappen | `GET …/files` |
| Läsa en fil | Läser filen | `GET …/files/{namn}` |
| Spara en fil och upptäcka att den ändrats | Jämför med det som lästes, eller laddar ned | `PUT` med `If-Match` |

Gränssnittet finns inte än. I Bowtie ligger filåtkomsten tillsammans med dialoger och projektlogik i `scripts/bowtie-project.js`, så den bryts ut först, i ett verktyg i taget.

### 6.2 Så kopplas verktygen till hubben

- **Verktygen är desamma.** De byggs inte om till moduler i hubben. Hubben länkar till dem som i dag ([design-hub.md](../design-hub.md), avsnitt 2).
- **Imagen samlar ihop dem.** Vid bygget kopieras hubben och varje verktyg, från en bestämd version av varje repo, till samma mappar bredvid varandra. Då fungerar hubbens relativa länkar (`../hfa-hta/HTA.html`) även på servern.
- **Nedladdning för sig.** Offlinefilerna (ett verktyg i en fil) byggs som i dag och kan också laddas ned från hubben.
- **Samma källa för båda.** Det finns ingen särskild onlinevariant att underhålla.

```mermaid
flowchart LR
  R["Verktygens repon"] -->|"som i dag"| O["Offlinefil<br/>ett verktyg"]
  R -->|"bestämd version"| I["Container-image<br/>hubb, verktyg och BFF"]
  I --> H["HFA Hub på webben"]
  H -->|"nedladdning"| O
```

### 6.3 Beroenden till tredje part (3PP)

**Det går att ta in bibliotek, tjänster, API:er och utvecklingsmiljöer som uppfyller 3PP-villkoren.** Villkoren vägs ihop, inget räcker ensamt:

| Villkor | Fråga att besvara |
|---|---|
| Livslängd | Har det funnits ett tag, och finns en plan framåt? |
| Support och community | Finns det aktiva underhållare, mer än en person, och får frågor och fel svar? |
| Licens | Är licensen förenlig med hur vi använder och sprider verktygen? |
| Säkerhet | Rapporteras och rättas sårbarheter, och kan vi bevaka dem? |
| Utbytbarhet | Bygger det på öppna standarder, och kan vi byta ut det om stödet upphör? |

- **Listan hålls på ett ställe** (för servern `package.json` med låsfil), med version, licens och skälet till varje val.
- **Verktygen i webbläsaren** har i dag inga paket utifrån. Ett paket tas in där bara om det uppfyller villkoren och kan bäddas in i offlinefilen, så att inget hämtas från nätet ([arkitekturen](../arkitektur.md), avsnitt 1). Den första gången det sker ska avsnitt 1 uppdateras.

### 6.4 Storlek

Beslutat 2027-01-01 som riktmärke, för det som laddas ned och körs i webbläsaren:

- **Ett fristående verktyg** (en HTML-fil) håller sig under ungefär **2 MB**.
- **Varje paket** som bäddas in är helst under **100 kB komprimerat**.

Siffrorna är en uppskattning, inte uppmätta gränser. Som jämförelse är offlinefilerna för HTA, Bowtie, FETA och STPA 200–300 kB i dag (2027-01-01), så alla har god marginal.

### 6.5 Läsbar kod

Beslutat 2027-01-01, och gäller all kod, även den som AI har genererat:

- **En utvecklare med medelgod kompetens ska kunna läsa och förstå koden.**
- **Komplexiteten hålls låg.** Hellre en rak lösning som är lätt att följa än en kort eller generell lösning som kräver förklaring.
- Det prövas vid granskning: går det inte att förstå en ändring utan att fråga, skrivs den om.

### 6.6 Granskning före paketering och checksummor

**Det som ska paketeras granskas innan offlinefilen byggs**, av en människa eller AI, medan källfilerna och paketen fortfarande ligger var för sig och går att läsa. I den färdiga HTML-filen är det svårare.

**Checksummor visar att det granskade är det som levereras:**

1. Vid granskningen räknas en SHA-256 för varje fil som ska in: HTML, egna skript och tredjepartspaket.
2. Summorna sparas i en lista i verktygets repo, tillsammans med version och datum för granskningen.
3. Bygget stoppar om en fil inte stämmer med listan.
4. Den färdiga offlinefilen får en egen SHA-256, så att den som laddat ned den kan kontrollera den.
5. Ett kontrollskript plockar ut skripten ur offlinefilen och jämför dem med listan.

```mermaid
flowchart LR
  K["Källfiler och paket"] --> G["Granskning<br/>människa eller AI"]
  G --> L["Lista med SHA-256"]
  K --> B["Bygget"]
  L -->|"måste stämma"| B
  B --> O["Offlinefil<br/>med egen SHA-256"]
```

Inget av detta finns än. Dagens bygge (`scripts/build/inline-offline.mjs`) lägger in skripten oförändrade som text, så jämförelsen i punkt 5 går att göra. Det ska det fortsätta göra: ingen hopslagning eller minifiering som gör att det levererade inte går att jämföra med det granskade.

### 6.7 Fler åtgärder för informationssäkerhet

Beslutat 2027-01-01 att de ska in i planen. Inget är byggt.

| Åtgärd | Vad den ger | Vad den kostar i komplexitet |
|---|---|---|
| **Content Security Policy** (CSP) | Begränsar vilka skript som får köras och vart sidan får skicka data | Märkbar, se nedan |
| **Subresource Integrity** | Hashar på det som hämtas utifrån | Ingen i dag: offlinefilerna hämtar inga skript utifrån. Blir aktuell först om något börjar hämtas |
| **Signerade releaser** | Visar att filen byggdes av repots arbetsflöde, till exempel med [GitHubs attesteringar](https://docs.github.com/en/actions/concepts/security/artifact-attestations) | Ett steg i bygget. Den som kontrollerar behöver ett verktyg (`gh attestation verify`) |
| **SBOM** (lista över komponenter) | Svarar på vad som ingår i en viss version | Ett steg i bygget. Nästan tom för verktygen så länge de saknar paket. Paket som bäddas in för hand måste listas |
| **Dependabot** | Varnar för kända sårbarheter | En inställning per repo. Ser bara beroenden som står i en manifestfil |
| **Reproducerbara byggen** | Samma källkod ger samma checksumma (6.6) | Liten: dagens bygge lägger bara in filerna. Radsluten behöver låsas (`.gitattributes`) så att Windows och Linux ger samma fil |

**CSP är mer än en rad**, kontrollerat mot offlinefilerna 2027-01-01:

- Skripten och stilarna ligger i filen. En strikt policy behöver då en hash för varje block, som räknas fram vid bygget. `'unsafe-inline'` är enklare men tar bort det mesta av skyddet. FETA har dessutom `style`-attribut i HTML.
- AI-panelen anropar Anthropic, Google, Hugging Face och en **adress som användaren själv anger** (lokal modell eller LiteLLM). En policy i filen kan inte känna till den adressen i förväg. Antingen släpps alla `https:`-adresser igenom, och då hindras inte dataläckage, eller så begränsas vilka adresser panelen får använda.
- I serverläget är det enklare: servern sätter policyn, och alla AI-anrop går till samma adress (`/api/ai`).

**Förslag till ordning:** låsta radslut, checksummor och Dependabot först. Sedan CSP på servern, därefter signering och SBOM, och CSP i offlinefilerna sist.

## 7. Drift med Kustomize och byggordning

```
deploy/
  base/              kustomization.yaml, deployment.yaml, service.yaml, configmap.yaml
  overlays/
    local/           kustomization.yaml och en Postgres för prov
    test/            kustomization.yaml, route.yaml
    prod/            kustomization.yaml, route.yaml
```

```mermaid
flowchart LR
  G["git: deploy/base och overlays"] -->|"kubectl apply -k"| C
  subgraph C["Namnrymd i klustret"]
    R["Route eller Gateway"] --> SV["Service"] --> P["Deployment<br/>BFF-containern"]
    CM["ConfigMap"] -.-> P
    SE["Secret<br/>skapas i klustret"] -.-> P
    P --> DB[("Postgres")]
  end
```

- Basen har inget som är särskilt för en miljö. Adress, route och image-tagg ligger i overlayn.
- Hemligheter ligger aldrig i git. De skapas i klustret.
- Containern kör utan root, med valfritt användar-id i grupp 0, och skriver inget till disk.
- OpenShift: `Route`. Annat Kubernetes: Gateway API. Bygg inte på Ingress NGINX, som [är avvecklad](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/).

**Byggordning**, varje steg går att prova:

1. Container som visar hubben och verktygen, med `/api/health`, lokalt och i klustret med Kustomize.
2. Projekt-API och Postgres. Bowtie öppnar och sparar ett projekt på servern. Bara exempeldata, ingen öppen adress.
3. Inloggning och behörighet. Först därefter riktiga analyser.
4. AI-vidarebefordran.
5. Fler verktyg (6.8).

## 8. Att avgöra

1. **Vilken inloggning?** Förslag: organisationens OpenID Connect, och Keycloak för lokala prov.
2. **Databas?** Förslag: Postgres, som i Themat.
3. **Ska AI-anropen gå via servern?** Förslag: ja i serverläget, i steg 4.
