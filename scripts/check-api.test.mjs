import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { extractApi, compareApi, changelogName } from "./check-api.mjs";

test("extractApi sammelt Klassen, Attribute, Tokens, JS, Icons und Exporte", async () => {
  const root = await mkdtemp(join(tmpdir(), "rh-api-"));
  const files = {
    "package.json": JSON.stringify({ exports: { ".": "./index.css" } }),
    "base.css": ".rh-visually-hidden{position:absolute}",
    "tokens/semantic.css": ":root{--color-text:#000;--_privat:1px} :root[data-theme=office]{--color-text:#111}",
    "components/x.css": ".rh-x[data-tone='danger'], .rh-x__y[aria-busy=\"true\"] {color:var(--color-text)} .rh-x[data-closing]{}",
    "js/m.js": 'export function openX(){} el.setAttribute("data-closing",""); new CustomEvent("rh-x-close")',
    "icons/close.svg": "<svg/>",
  };
  for (const [p, c] of Object.entries(files)) {
    await mkdir(dirname(join(root, p)), { recursive: true });
    await writeFile(join(root, p), c);
  }
  assert.deepEqual(await extractApi(root), [
    'attribut [aria-busy="true"]',
    'attribut [data-theme="office"]',
    'attribut [data-tone="danger"]',
    "ereignis rh-x-close",
    "export .",
    "icon close",
    "js openX",
    "klasse .rh-visually-hidden",
    "klasse .rh-x",
    "klasse .rh-x__y",
    "token --color-text",
  ]);
});

const api = ["klasse .rh-a", "token --color-b"];

test("compareApi: alles gleich → keine Fehler", () => {
  assert.deepEqual(compareApi({ current: api, committed: api, base: api, changelog: "" }), []);
});

test("compareApi: Code weicht von api.txt ab", () => {
  const [e] = compareApi({ current: [...api, "klasse .rh-c"], committed: api, base: null, changelog: "" });
  assert.match(e, /api:update[\s\S]*\+ klasse \.rh-c/);
});

test("compareApi: Wegfall gegenüber main ohne CHANGELOG-Eintrag", () => {
  const e = compareApi({ current: ["klasse .rh-a"], committed: ["klasse .rh-a"], base: api, changelog: "## Unreleased\n\n## [0.2.0]\n- --color-b\n" });
  assert.equal(e.length, 1);
  assert.match(e[0], /token --color-b.*Breaking/);
});

test("compareApi: Wegfall ist unter Unreleased genannt → erlaubt", () => {
  const changelog = "## Unreleased\n\n### Migration\n\n- `--color-b` → `--color-a`\n\n## [0.2.0]\n";
  assert.deepEqual(compareApi({ current: ["klasse .rh-a"], committed: ["klasse .rh-a"], base: api, changelog }), []);
});

test("changelogName", () => {
  assert.equal(changelogName("klasse .rh-a__b"), "rh-a__b");
  assert.equal(changelogName('attribut [data-tone="danger"]'), 'data-tone="danger"');
  assert.equal(changelogName("token --color-b"), "--color-b");
});
