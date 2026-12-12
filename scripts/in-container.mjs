// Führt einen Befehl im offiziellen Playwright-Container aus, passend zur installierten Version.
// So rendern Schriften überall gleich, und Vergleichsbilder entstehen nur hier.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { version } = require("@playwright/test/package.json");
const pnpm = require("../package.json").packageManager; // z. B. pnpm@10.29.3
// Jedes Argument einzeln quoten: aus `-g "@visual shell"` würden sonst zwei Wörter.
const cmd = process.argv.slice(2).map((a) => `'${a.replaceAll("'", `'\\''`)}'`).join(" ");
// Neuere Node-Versionen im Image bringen kein corepack mehr mit — pnpm daher in der festgelegten Version per npm.
const script = `npm i -g --silent ${pnpm} && pnpm install --frozen-lockfile --store-dir /tmp/pnpm-store >/dev/null && ${cmd}`;
const { status } = spawnSync(
  "docker",
  ["run", "--rm", "--ipc=host", "-e", "CI", "-v", `${process.cwd()}:/work`,
   // Eigenes node_modules im Container: das des Rechners bleibt unberührt.
   "-v", "/work/node_modules", "-w", "/work",
   `mcr.microsoft.com/playwright:v${version}-noble`, "bash", "-c", script],
  { stdio: "inherit" },
);
process.exit(status ?? 1);
