#!/usr/bin/env node
// Reviews the third-party tools against the 3PP criteria and writes docs/3pp/. Node 20+, no packages.
//   node scripts/3pp/review.mjs           fetch facts and write the reports
//   node scripts/3pp/review.mjs --check   only fail if the code uses something that is not in register.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scan } from "./scan.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const dsRoot = path.resolve(here, "../..");
const workspace = process.env.HFA_WORKSPACE || path.dirname(dsRoot);
const out = path.join(dsRoot, "docs/3pp");
const register = JSON.parse(fs.readFileSync(path.join(here, "register.json"), "utf8"));
const today = new Date().toISOString().slice(0, 10);

const { found, missing } = scan(workspace);
const known = new Set(register.verktyg.flatMap((t) => t.match));
const unknown = [...found.keys()].filter((k) => !known.has(k) && !(k.startsWith("host:") && register.ignoreraVardar.includes(k.slice(5)))).sort();
const unused = register.verktyg.filter((t) => !t.match.some((m) => found.has(m)));

if (missing.length) console.error(`Saknade repon i ${workspace}: ${missing.join(", ")}`);
for (const k of unknown) console.error(`Inte i registret: ${k}  (${[...found.get(k)][0]})`);
if (process.argv.includes("--check")) process.exit(unknown.length || missing.length ? 1 : 0);
// A partial checkout would silently drop tools from the reports.
if (missing.length) process.exit(1);

async function get(url, options = {}) {
  const headers = { "user-agent": "hfa-3pp-review", ...options.headers };
  if (url.startsWith("https://api.github.com/") && process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(url, { ...options, headers, signal: AbortSignal.timeout(20000) });
    return res.ok ? { data: await res.json(), headers: res.headers } : null;
  } catch { return null; }
}
const post = (url, body) => get(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// Installed versions and licences, from every lockfile.
const locked = new Map();
for (const dir of ["hfa-ds", "hfa-stpa/mermaid-stpa"]) {
  const file = path.join(workspace, dir, "package-lock.json");
  if (!fs.existsSync(file)) continue;
  for (const [key, p] of Object.entries(JSON.parse(fs.readFileSync(file, "utf8")).packages)) {
    if (!key) continue;
    const name = key.split("node_modules/").pop();
    locked.set(`${name}@${p.version}`, { name, version: p.version, license: p.license, top: key === `node_modules/${name}` });
  }
}

// null = could not be checked.
async function advisories(packages) {
  const body = {};
  for (const p of packages) (body[p.name] ??= []).push(p.version);
  const res = await post("https://registry.npmjs.org/-/npm/v1/security/advisories/bulk", body);
  return res ? res.data : null;
}
async function osv(ecosystem, name, version) {
  const res = await post("https://api.osv.dev/v1/query", { package: { ecosystem, name }, version });
  return res ? (res.data.vulns ?? []).map((v) => v.id) : null;
}

async function facts(tool) {
  const f = {};
  const repoFiles = tool.versionFran && path.join(workspace, "hfa-ds", tool.versionFran[0]);
  if (repoFiles && fs.existsSync(repoFiles)) f.version = fs.readFileSync(repoFiles, "utf8").match(new RegExp(tool.versionFran[1]))?.[1];

  if (tool.npm) {
    const res = await get(`https://registry.npmjs.org/${tool.npm}`);
    const lock = [...locked.values()].find((p) => p.name === tool.npm && p.top);
    if (res) {
      const d = res.data, latest = d["dist-tags"].latest;
      Object.assign(f, { senaste: latest, senasteSlapp: d.time[latest], forstaSlapp: d.time.created, underhallare: d.maintainers?.length,
        licens: lock?.license ?? d.versions[latest].license, foraldrad: Boolean(d.versions[latest].deprecated) });
      f.version = lock?.version ?? latest;
      const adv = await advisories([{ name: tool.npm, version: f.version }]);
      if (adv) f.sarbarheter = (adv[tool.npm] ?? []).map((a) => a.url);
    }
  }
  if (tool.pypi) {
    const res = await get(`https://pypi.org/pypi/${tool.pypi}/json`);
    if (res) {
      const { info, releases, vulnerabilities } = res.data;
      const dates = Object.values(releases).flat().map((r) => r.upload_time_iso_8601).sort();
      const classifier = info.classifiers?.find((c) => c.startsWith("License ::"))?.split(" :: ").pop();
      Object.assign(f, { version: info.version, senaste: info.version, senasteSlapp: dates.at(-1), forstaSlapp: dates[0],
        licens: info.license_expression || classifier || info.license?.split("\n")[0] || undefined,
        sarbarheter: (vulnerabilities ?? []).map((v) => v.id), foraldrad: Boolean(info.yanked) });
    }
  }
  if (tool.github) {
    const api = `https://api.github.com/repos/${tool.github}`;
    const repo = await get(api);
    if (repo) {
      const d = repo.data;
      f.arkiverad = d.archived;
      f.senasteAktivitet = d.pushed_at;
      f.forstaSlapp ??= d.created_at;
      f.licens ??= d.license?.spdx_id === "NOASSERTION" ? undefined : d.license?.spdx_id;
      const c = await get(`${api}/contributors?per_page=1`);
      if (c) f.bidragsgivare = Number(c.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/)?.[1] ?? c.data.length);
    }
    const advisoryList = await get(`${api}/security-advisories?state=published&per_page=100`);
    if (advisoryList) f.publiceradeRad = advisoryList.data.length;
  }
  if (tool.osv && f.version) f.sarbarheter = (await osv(...tool.osv, f.version)) ?? undefined;
  if (tool.github && tool.typ === "CI-steg") f.sarbarheter = (await osv("GitHub Actions", tool.github, undefined)) ?? undefined;
  f.licens ??= tool.licens;
  f.slutPaStod = tool.eol;
  if (tool.nodeSchema && f.version) {
    const s = await get("https://raw.githubusercontent.com/nodejs/Release/main/schedule.json");
    f.slutPaStod = s?.data[`v${f.version}`]?.end;
  }
  return f;
}

const years = (date) => (Date.now() - new Date(date)) / (365.25 * 864e5);
const OK = "Uppfyllt", WATCH = "Att bevaka", FAIL = "Inte uppfyllt", NA = "Ej kontrollerat";
const PERMISSIVE = /^\(?(MIT|Apache-2\.0|Apache Software License|BSD-[23]-Clause|BSD License|ISC|0BSD|PSF-2\.0|BlueOak-1\.0\.0|CC0-1\.0|Unlicense|OFL-1\.1)/i;

function judge(tool, f) {
  const service = tool.villkor && !tool.npm && !tool.github;
  const j = {};
  const active = f.senasteAktivitet ?? f.senasteSlapp;
  if (f.slutPaStod && new Date(f.slutPaStod) < new Date()) j.Livslängd = [FAIL, `Versionen ${f.version} får inte längre säkerhetsrättningar (sedan ${f.slutPaStod}).`];
  else if (f.arkiverad || f.foraldrad) j.Livslängd = [FAIL, "Projektet är arkiverat eller utfasat."];
  else if (active && f.forstaSlapp) j.Livslängd = [years(active) > 2 ? FAIL : years(active) > 1 || years(f.forstaSlapp) < 2 ? WATCH : OK,
    `Finns sedan ${f.forstaSlapp.slice(0, 4)}. Senaste aktivitet ${active.slice(0, 10)}.${f.slutPaStod ? ` Stöd till ${f.slutPaStod}.` : ""}`];
  else j.Livslängd = [NA, service ? "Bedöms för hand: tjänstens livslängd går inte att hämta automatiskt." : "Uppgifterna kunde inte hämtas."];

  const people = Math.max(f.bidragsgivare ?? 0, f.underhallare ?? 0);
  if (people) j["Support och community"] = [people < 2 ? WATCH : OK, [f.bidragsgivare && `${f.bidragsgivare} bidragsgivare på GitHub`, f.underhallare && `${f.underhallare} underhållare på npm`].filter(Boolean).join(", ") + "."];
  else j["Support och community"] = [NA, service ? "Kommersiell tjänst. Supportvillkoren är inte granskade." : "Uppgifterna kunde inte hämtas."];

  if (f.licens && PERMISSIVE.test(f.licens)) j.Licens = [OK, `${f.licens}. Tillåtande licens, licenstexten ska följa med vid spridning.`];
  else if (f.licens) j.Licens = [WATCH, `${f.licens}. Villkoren behöver läsas.`];
  else j.Licens = [NA, tool.villkor ? `Användarvillkoren är inte granskade: ${tool.villkor}` : "Licensen kunde inte hämtas."];
  if (tool.villkor && f.licens) j.Licens[1] += ` Villkor: ${tool.villkor}`;

  if (f.sarbarheter?.length) j.Säkerhet = [tool.typ === "CI-steg" ? WATCH : FAIL, `Kända sårbarheter${tool.typ === "CI-steg" ? " (kontrollera att vald version är rättad)" : ` i ${f.version}`}: ${f.sarbarheter.join(", ")}`];
  else if (f.sarbarheter) j.Säkerhet = [OK, `Inga kända sårbarheter${f.version ? ` i ${f.version}` : ""}.`];
  else j.Säkerhet = [NA, service ? "Bedöms för hand: tjänsten har ingen version att slå upp." : "Sårbarhetsdatabasen kunde inte nås eller saknar verktyget."];

  j.Utbytbarhet = tool.utbytbarhet;
  return j;
}

const worst = (j) => [FAIL, WATCH, NA, OK].find((v) => Object.values(j).some(([s]) => s === v));

// Keep the last fetched value when a source is unreachable, so a run with less network does not erase facts.
const factsFile = path.join(out, "fakta.json");
const previous = fs.existsSync(factsFile) ? JSON.parse(fs.readFileSync(factsFile, "utf8")) : {};
const store = {}, rows = [];
fs.mkdirSync(out, { recursive: true });

for (const tool of register.verktyg.filter((t) => !unused.includes(t))) {
  const fresh = Object.fromEntries(Object.entries(await facts(tool)).filter(([, v]) => v !== undefined));
  const old = previous[tool.id] ?? {};
  // A new version needs its own vulnerability check.
  if (fresh.version && old.version !== fresh.version) delete old.sarbarheter;
  const f = { ...old, ...fresh };
  store[tool.id] = f;
  const j = judge(tool, f), total = worst(j);
  const where = [...new Set(tool.match.flatMap((m) => [...(found.get(m) ?? [])]))].sort();
  rows.push({ tool, f, j, total });
  fs.writeFileSync(path.join(out, `${tool.id}.md`), `# ${tool.namn}

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

**Samlad bedömning: ${total}** (${today})

| | |
|---|---|
| Typ | ${tool.typ} |
| Används till | ${tool.anvands} |
| Version | ${f.version ?? "–"}${f.senaste && f.senaste !== f.version ? ` (senaste ${f.senaste})` : ""} |

| Villkor | Bedömning | Underlag |
|---|---|---|
${Object.entries(j).map(([k, [s, why]]) => `| ${k} | ${s} | ${why} |`).join("\n")}
${tool.anmarkning ? `\n## Att tänka på\n\n${tool.anmarkning}\n` : ""}
## Hittat i

${where.slice(0, 12).map((w) => `- \`${w}\``).join("\n")}${where.length > 12 ? `\n- och ${where.length - 12} filer till` : ""}
`);
}

// Transitive npm packages: licence and known vulnerabilities for everything in the lockfiles.
const all = [...locked.values()];
const adv = await advisories(all);
const odd = all.filter((p) => !PERMISSIVE.test(p.license ?? "")).sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(path.join(out, "npm-paket.md"), `# Alla npm-paket i låsfilerna

<!-- Skapas av scripts/3pp/review.mjs. -->

${all.length} paket i hfa-ds och hfa-stpa/mermaid-stpa, även indirekta beroenden (${today}). Inget av dem följer med i verktygen utom de som Mermaid bäddar in i offlinedemon.

## Kända sårbarheter

${adv === null ? "Kunde inte kontrolleras." : Object.keys(adv).length === 0 ? "Inga." : `| Paket | Allvar | Råd |\n|---|---|---|\n${Object.entries(adv).flatMap(([n, l]) => l.map((a) => `| ${n} | ${a.severity} | ${a.url} |`)).join("\n")}`}

## Licenser att titta på

${odd.length === 0 ? "Alla paket har en tillåtande licens." : `| Paket | Licens |\n|---|---|\n${odd.map((p) => `| ${p.name} ${p.version} | ${p.license ?? "saknas i låsfilen"} |`).join("\n")}`}
`);

const order = [FAIL, WATCH, NA, OK];
rows.sort((a, b) => order.indexOf(a.total) - order.indexOf(b.total) || a.tool.namn.localeCompare(b.tool.namn));
fs.writeFileSync(path.join(out, "README.md"), `# Tredjepartsverktyg (3PP)

<!-- Skapas av scripts/3pp/review.mjs. Ändra bedömningar i scripts/3pp/register.json. -->

Senaste granskning: ${today}. Hittade i koden i de sju hfa-repona och bedömda mot villkoren livslängd, support och community, licens, säkerhet och utbytbarhet (planerad serverarkitektur, avsnitt 6.3). Villkoren vägs ihop. Den samlade bedömningen visar det sämsta villkoret och är ett underlag för beslut, inte ett godkännande.

| Verktyg | Typ | Samlad | Livslängd | Support | Licens | Säkerhet | Utbytbarhet |
|---|---|---|---|---|---|---|---|
${rows.map(({ tool, j, total }) => `| [${tool.namn}](${tool.id}.md) | ${tool.typ} | **${total}** | ${Object.values(j).map(([s]) => s).join(" | ")} |`).join("\n")}

Indirekta npm-beroenden: [npm-paket.md](npm-paket.md).
${unknown.length ? `\n## Hittat men inte bedömt\n\nLägg in dessa i \`scripts/3pp/register.json\`.\n\n${unknown.map((k) => `- \`${k}\` i \`${[...found.get(k)][0]}\``).join("\n")}\n` : ""}${unused.length ? `\n## I registret men inte längre i koden\n\n${unused.map((t) => `- ${t.namn}`).join("\n")}\n` : ""}
## Så körs granskningen

- Automatiskt: arbetsflödet \`3pp-review.yml\` den första varje månad, för hand från Actions, och när registret eller beroendena ändras i en PR.
- För hand: \`npm run review:3pp\` (repona bredvid varandra). \`npm run check:3pp\` fallerar om koden använder något som inte finns i registret.
- Bedömningsgränser: ingen aktivitet på ett år ger "Att bevaka", två år "Inte uppfyllt". En enda underhållare, eller en licens utanför de tillåtande, ger "Att bevaka".
- Källor: npm, PyPI, GitHub, OSV och Node.js släppschema. Går en källa inte att nå behålls förra värdet i \`fakta.json\`.
`);
fs.writeFileSync(factsFile, JSON.stringify(store, null, 2) + "\n");
console.log(`${rows.length} verktyg granskade: ${order.map((v) => `${rows.filter((r) => r.total === v).length} ${v.toLowerCase()}`).join(", ")}.`);
