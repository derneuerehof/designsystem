import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { supported, enhancements, runBrowserCheck } from "./check-browsers.mjs";

test("supported: Versionen, Präfixe, Entfernungen", () => {
  assert.equal(supported({ version_added: "17.5" }, "17.0"), false);
  assert.equal(supported({ version_added: "≤15.4" }, "17.0"), true);
  assert.equal(supported({ version_added: false }, "17.0"), false);
  assert.equal(supported({ version_added: "10", version_removed: "16" }, "17.0"), false);
  assert.equal(supported([{ prefix: "-webkit-", version_added: "1" }], "17.0", new Set(), "x"), false);
  assert.equal(supported([{ prefix: "-webkit-", version_added: "1" }], "17.0", new Set(["-webkit-x"]), "x"), true);
});

const README = `## Unterstützte Browser

| Funktion | Safari | Chrome/Edge | Firefox | Fehlt sie … |
|---|---|---|---|---|
| \`popover\` (Toast) | 17.0 | 114 | 125 | — |
| \`@starting-style\` | 17.5 | 117 | 129 | ohne Animation |

## Entwickeln
`;

test("enhancements: nur Zeilen mit Folge, nur Code-Spans", () => {
  assert.deepEqual(enhancements(README), ["@starting-style"]);
});

async function pkg(css, readme = README) {
  const root = await mkdtemp(join(tmpdir(), "rh-browsers-"));
  const files = { "README.md": readme, "base.css": "", "tokens/semantic.css": "", "fonts/fonts.css": "", "components/x.css": css };
  for (const [p, c] of Object.entries(files)) {
    await mkdir(dirname(join(root, p)), { recursive: true });
    await writeFile(join(root, p), c);
  }
  return root;
}
const today = new Date("2026-12-13");

test("Funktion ab iOS 17.5 ohne README-Eintrag schlägt an", async () => {
  const { errors } = await runBrowserCheck(await pkg(".a{text-wrap:balance}"), today);
  assert.ok(errors.some((e) => /components\/x\.css: text-wrap: balance fehlt in safari_ios 17\.0/.test(e)), errors.join("\n"));
});

test("als Verbesserung im README, in @supports oder ab iOS 17.0 → erlaubt", async () => {
  const css = "@starting-style{.a{opacity:0}} @supports (text-wrap:balance){.b{text-wrap:balance}} .c:popover-open{color:red}";
  assert.deepEqual((await runBrowserCheck(await pkg(css), today)).errors, []);
});

test("cursor auf iOS zählt nicht", async () => {
  assert.deepEqual((await runBrowserCheck(await pkg(".a{cursor:pointer}"), today)).errors, []);
});
