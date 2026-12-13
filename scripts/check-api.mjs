// Schnittstellen-Prüfung: `pnpm check:api`. Die öffentliche Schnittstelle des Pakets steht in
// api.txt: Klassen, data-/aria-Attribute in Selektoren, semantische Tokens, JS-Exporte und
// -Ereignisse, Icons, Paket-Exporte. Schlägt fehl, wenn
//  - der Code etwas anderes anbietet als api.txt (→ `pnpm api:update`, Änderung im PR sichtbar), oder
//  - gegenüber main etwas wegfällt, das CHANGELOG.md unter „Unreleased“ nicht nennt (Breaking Change).

import { readFile, readdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseRules } from "./check.mjs";

const HEADER = "# Öffentliche Schnittstelle — erzeugt von `pnpm api:update`, nicht von Hand ändern.\n";

const ls = async (root, dir, ext) =>
  (await readdir(join(root, dir))).filter((f) => f.endsWith(ext)).sort().map((f) => `${dir}/${f}`);

/** Alle Einträge der Schnittstelle, sortiert, je Zeile „art name“. */
export async function extractApi(root) {
  const api = new Set();
  const read = (p) => readFile(join(root, p), "utf8");
  const cssFiles = ["base.css", ...(await ls(root, "tokens", ".css")), ...(await ls(root, "components", ".css"))];
  for (const path of cssFiles) {
    for (const { selectors, declarations } of parseRules(await read(path))) {
      for (const sel of selectors.filter((s) => !s.startsWith("@"))) {
        for (const [, cls] of sel.matchAll(/\.(rh-[\w-]+)/g)) api.add(`klasse .${cls}`);
        for (const [, attr, value] of sel.matchAll(/\[((?:data|aria)-[\w-]+)(?:\s*=\s*["']?([^"'\]]+)["']?)?\]/g)) {
          api.add(`attribut [${attr}${value === undefined ? "" : `="${value}"`}]`);
        }
      }
      if (path === "tokens/semantic.css") {
        for (const { prop } of declarations) if (prop.startsWith("--") && !prop.startsWith("--_")) api.add(`token ${prop}`);
      }
    }
  }
  for (const path of await ls(root, "js", ".js")) {
    const js = await read(path);
    // Attribute, die das Modul selbst setzt, sind sein Innenleben, keine Schnittstelle.
    for (const [, attr] of js.matchAll(/setAttribute\(\s*["']((?:data|aria)-[\w-]+)/g)) {
      for (const l of api) if (l.startsWith(`attribut [${attr}`)) api.delete(l);
    }
    for (const [, name] of js.matchAll(/export\s+(?:async\s+)?(?:function|const|let|class)\s+(\w+)/g)) api.add(`js ${name}`);
    for (const [, name] of js.matchAll(/new CustomEvent\(\s*["']([\w-]+)/g)) api.add(`ereignis ${name}`);
  }
  for (const path of await ls(root, "icons", ".svg")) api.add(`icon ${path.slice(6, -4)}`);
  for (const key of Object.keys(JSON.parse(await read("package.json")).exports ?? {})) api.add(`export ${key}`);
  return [...api].sort();
}

export const parseApi = (text) => text.split("\n").filter((l) => l && !l.startsWith("#"));
export const formatApi = (lines) => HEADER + lines.join("\n") + "\n";

/** Was CHANGELOG.md für einen weggefallenen Eintrag nennen muss: „rh-x“, „data-tone="danger"“, „--color-x“ … */
export const changelogName = (line) => line.slice(line.indexOf(" ") + 1).replace(/^\.|^\[|\]$/g, "");

/** Text des Abschnitts „## Unreleased“. */
export const unreleased = (changelog) => changelog.split(/^## \[?Unreleased\]?.*$/m)[1]?.split(/^## /m)[0] ?? "";

/** Fehler für Code ≠ api.txt und für Wegfälle gegenüber `base` ohne CHANGELOG-Eintrag. */
export function compareApi({ current, committed, base, changelog }) {
  const errors = [];
  const added = current.filter((l) => !committed.includes(l));
  const gone = committed.filter((l) => !current.includes(l));
  if (added.length || gone.length) {
    errors.push(
      `[api] api.txt passt nicht zum Code — \`pnpm api:update\` ausführen und die Änderung committen:\n` +
        [...added.map((l) => `  + ${l}`), ...gone.map((l) => `  − ${l}`)].join("\n"),
    );
  }
  const notes = unreleased(changelog);
  for (const line of base?.filter((l) => !current.includes(l)) ?? []) {
    if (!notes.includes(changelogName(line))) {
      errors.push(`[api] „${line}“ fällt weg (Breaking Change) — in CHANGELOG.md unter Unreleased nennen, am besten unter „Migration“`);
    }
  }
  return errors;
}

/** api.txt auf main (bzw. API_BASE); null, wenn es die Datei oder den Ref dort nicht gibt. */
function baseApi(root) {
  const ref = process.env.API_BASE ?? "origin/main";
  try {
    return parseApi(execFileSync("git", ["show", `${ref}:api.txt`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    console.warn(`Hinweis: kein api.txt auf ${ref} — Breaking-Change-Prüfung übersprungen`);
    return null;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const current = await extractApi(root);
  if (process.argv.includes("--update")) {
    await writeFile(join(root, "api.txt"), formatApi(current));
    console.log(`✔ api.txt geschrieben (${current.length} Einträge)`);
  } else {
    const errors = compareApi({
      current,
      committed: parseApi(await readFile(join(root, "api.txt"), "utf8").catch(() => "")),
      base: baseApi(root),
      changelog: await readFile(join(root, "CHANGELOG.md"), "utf8"),
    });
    for (const e of errors) console.error(e);
    console.log(errors.length ? `✖ ${errors.length} Fehler` : `✔ Schnittstelle: api.txt aktuell (${current.length} Einträge)`);
    process.exitCode = errors.length ? 1 : 0;
  }
}
