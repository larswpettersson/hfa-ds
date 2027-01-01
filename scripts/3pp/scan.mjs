// Finds third-party tools referenced in the hfa repos: packages, CI actions, runtimes, external hosts.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export const REPOS = ["ds", "bowtie", "feta", "hta", "hub", "rbd", "stpa"].map((r) => `hfa-${r}`);

const CODE = /\.(html|js|mjs|ts|css|py|sh|json|ya?ml)$/;
const SKIP = /(^|\/)(node_modules|data|fixtures|tests?|docs)\/|package-lock\.json$|offline[^/]*\.html$|(^|\/)scripts\/3pp\/|\.github\/workflows\/3pp-review\.yml$/;

export function scan(workspace) {
  const found = new Map(); // key -> Set of "repo/file"
  const missing = [];
  const add = (key, where) => (found.get(key) ?? found.set(key, new Set()).get(key)).add(where);

  for (const repo of REPOS) {
    const root = path.join(workspace, repo);
    if (!fs.existsSync(root)) { missing.push(repo); continue; }
    const files = execFileSync("git", ["-C", root, "ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
    for (const file of files) {
      const where = `${repo}/${file}`;
      const base = path.basename(file);
      if (base === "CLAUDE.md") add("fil:CLAUDE.md", where);
      if (base === "devcontainer.json") add("fil:devcontainer.json", where);
      if (base === "scan-secrets.sh") add("fil:scan-secrets.sh", where);
      if (SKIP.test(file) || !CODE.test(file)) continue;
      const text = fs.readFileSync(path.join(root, file), "utf8");

      if (base === "package.json") {
        const p = JSON.parse(text);
        for (const name of Object.keys({ ...p.dependencies, ...p.devDependencies, ...p.peerDependencies, ...p.optionalDependencies })) add(`npm:${name}`, where);
      }
      if (file.startsWith(".github/workflows/")) {
        for (const m of text.matchAll(/uses:\s*([\w.-]+\/[\w.-]+)/g)) add(`action:${m[1]}`, where);
        for (const m of text.matchAll(/pip install\s+((?:-\S+\s+)*)([A-Za-z][\w.-]*)/g)) add(`pypi:${m[2]}`, where);
        if (text.includes("node-version")) add("runtime:node", where);
        if (text.includes("python-version")) add("runtime:python", where);
      }
      if (file.endsWith(".py")) add("runtime:python", where);
      if (file.endsWith(".mjs")) add("runtime:node", where);
      for (const m of text.matchAll(/"command":\s*"(?:uvx|npx)",\s*"args":\s*\[\s*(?:"-y",\s*)?"([^"]+)"/g)) add(`uvx:${m[1]}`, where);
      for (const m of text.matchAll(/https?:\/\/([A-Za-z0-9.-]+)/g)) add(`host:${m[1].replace(/\.$/, "")}`, where);
      if (text.includes("localhost:11434")) add("kod:11434", where);
    }
  }
  return { found, missing };
}
