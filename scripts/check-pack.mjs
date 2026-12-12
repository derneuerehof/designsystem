// Prüft die Dateiliste des Pakets (Korrektur-Spec Anhang C): nichts fehlt, nichts Fremdes ist dabei.
import { execFileSync } from "node:child_process";

const { files } = JSON.parse(execFileSync("pnpm", ["pack", "--dry-run", "--json"], { encoding: "utf8" }));
const paths = files.map((f) => f.path);

const required = [
  "package.json", "README.md", "LICENSE", "AGENTS.md", "CHANGELOG.md", "index.css", "base.css",
  "tokens/primitives.css", "tokens/semantic.css", "fonts/fonts.css", "js/bottom-sheet.js",
];
const patterns = [/^components\/[\w-]+\.css$/, /^fonts\/[\w-]+\.woff2$/, /^icons\/[\w-]+\.svg$/];
const forbidden = /^(tests|patterns|scripts|docs|\.github)\//;

const errors = [
  ...required.filter((p) => !paths.includes(p)).map((p) => `fehlt: ${p}`),
  ...patterns.filter((re) => !paths.some((p) => re.test(p))).map((re) => `fehlt: ${re.source}`),
  ...paths.filter((p) => forbidden.test(p)).map((p) => `gehört nicht ins Paket: ${p}`),
];
for (const e of errors) console.error(`[paket] ${e}`);
console.log(errors.length ? `✖ ${errors.length} Fehler in der Paketliste` : `✔ Paketliste vollständig (${paths.length} Dateien)`);
process.exitCode = errors.length ? 1 : 0;
