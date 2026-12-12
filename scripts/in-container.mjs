// Führt einen Befehl im offiziellen Playwright-Container aus, passend zur installierten Version.
// So rendern Schriften überall gleich, und Vergleichsbilder entstehen nur hier.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const { version } = createRequire(import.meta.url)("@playwright/test/package.json");
const cmd = process.argv.slice(2).join(" ");
const script = `corepack enable >/dev/null && pnpm install --frozen-lockfile --store-dir /tmp/pnpm-store >/dev/null && ${cmd}`;
const { status } = spawnSync(
  "docker",
  ["run", "--rm", "--ipc=host", "-e", "CI", "-v", `${process.cwd()}:/work`, "-w", "/work",
   `mcr.microsoft.com/playwright:v${version}-noble`, "bash", "-c", script],
  { stdio: "inherit" },
);
process.exit(status ?? 1);
