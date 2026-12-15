import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runChecks, parseRules } from "./check.mjs";

const FILES = ["index.css", "base.css", "tokens/", "fonts/", "components/", "icons/", "js/", "AGENTS.md"];

/** Ein korrektes Mini-Paket; `files` überschreibt oder ergänzt einzelne Dateien. */
async function pkg(files = {}) {
  const root = await mkdtemp(join(tmpdir(), "rh-check-"));
  const all = {
    "package.json": JSON.stringify({ files: FILES }),
    "tokens/semantic.css":
      ":root{--color-text:#000;--space-1:.25rem;--text-body:1rem;--text-caption:.8125rem;--motion-fast:120ms;}",
    "AGENTS.md": "# Agenten\n",
    ...files,
  };
  for (const [path, content] of Object.entries(all)) {
    if (content === null) continue;
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}

/** Komponente samt Doku, damit nur die gewünschte Regel anschlägt. */
const comp = (css, name = "x") => ({
  [`components/${name}.css`]: css,
  [`components/${name}.md`]: "# x\n",
  "AGENTS.md": `| X | Zweck | components/${name}.md |\n`,
});

async function errorsFor(files) {
  const { errors } = await runChecks(await pkg(files));
  return errors;
}
const has = (errors, rule, ...parts) =>
  errors.some((e) => e.startsWith(`[${rule}]`) && parts.every((p) => e.includes(p)));

test("korrektes Mini-Paket hat keine Fehler", async () => {
  assert.deepEqual(await errorsFor(comp(".a{color:var(--color-text);padding:var(--space-1)}")), []);
});

test("[token] Primitiv in Komponente", async () => {
  const e = await errorsFor(comp(".a{color:var(--brick-700)}"));
  assert.ok(has(e, "token", "x.css", "--brick-700"), e.join("\n"));
});

test("[token] private --_-Variable ist erlaubt", async () => {
  const e = await errorsFor(comp(".a{--_c:var(--color-text);color:var(--_c)}"));
  assert.deepEqual(e, []);
});

for (const value of ["#fff", "rgb(0 0 0)", "oklch(50% .1 30)", "white"]) {
  test(`[farbe] Literal ${value}`, async () => {
    const e = await errorsFor(comp(`.a{color:${value}}`));
    assert.ok(has(e, "farbe", "x.css"), e.join("\n"));
  });
}

test("[farbe] color-mix mit Token und currentColor sind erlaubt", async () => {
  const e = await errorsFor(
    comp(".a{color:color-mix(in oklch, var(--color-text) 20%, transparent);border-color:currentColor}"),
  );
  assert.deepEqual(e, []);
});

test("[farbe] Hex in Selektor zählt nicht", async () => {
  const e = await errorsFor(comp("#fff .a{color:var(--color-text)}"));
  assert.ok(!has(e, "farbe"), e.join("\n"));
});

test("[var] undefiniertes Token in base.css", async () => {
  const e = await errorsFor({ "base.css": "html{color:var(--nirgends)}" });
  assert.ok(has(e, "var", "base.css", "--nirgends"), e.join("\n"));
});

test("[dauer] feste Dauer in Komponente", async () => {
  const e = await errorsFor(comp(".a{transition:opacity 150ms}"));
  assert.ok(has(e, "dauer", "x.css"), e.join("\n"));
});

test("[dauer] Motion-Token und rem-Werte sind erlaubt", async () => {
  const e = await errorsFor(comp(".a{transition:opacity var(--motion-fast);padding:0.5rem}"));
  assert.deepEqual(e, []);
});

test("[fokus] outline:none ohne :focus-visible", async () => {
  const e = await errorsFor(comp(".a:focus{outline:none}"));
  assert.ok(has(e, "fokus", "x.css"), e.join("\n"));
});

test("[fokus] outline:none mit :focus-visible-Ersatz ist erlaubt", async () => {
  const e = await errorsFor(
    comp(".a:focus{outline:none}.a:focus-visible{outline:3px solid var(--color-text)}"),
  );
  assert.deepEqual(e, []);
});

test("[schrift] Pixelgröße", async () => {
  const e = await errorsFor(comp(".a{font-size:14px}"));
  assert.ok(has(e, "schrift", "x.css"), e.join("\n"));
});

test("[schrift] Token und inherit erlaubt, 100% nur in base.css", async () => {
  assert.deepEqual(await errorsFor(comp(".a{font-size:var(--text-body)}.b{font-size:inherit}")), []);
  assert.deepEqual(await errorsFor({ "base.css": "html{font-size:100%}" }), []);
  assert.ok(has(await errorsFor(comp(".a{font-size:100%}")), "schrift"));
});

test("[caption] --text-caption außerhalb von compact", async () => {
  const e = await errorsFor(comp(".a{font-size:var(--text-caption)}"));
  assert.ok(has(e, "caption", "x.css"), e.join("\n"));
});

test("[caption] --text-caption unter compact ist erlaubt", async () => {
  const e = await errorsFor(comp('html[data-density="compact"] .a{font-size:var(--text-caption)}'));
  assert.deepEqual(e, []);
});

test("[versal] text-transform: uppercase", async () => {
  const e = await errorsFor({ "base.css": "h1{text-transform: uppercase}" });
  assert.ok(has(e, "versal", "base.css"), e.join("\n"));
});

test("[doku] Komponente ohne .md", async () => {
  const e = await errorsFor({ "components/x.css": ".a{}", "AGENTS.md": "components/x.md" });
  assert.ok(has(e, "doku", "x.md"), e.join("\n"));
});

test("[doku] Komponente fehlt in AGENTS.md", async () => {
  const e = await errorsFor({ "components/x.css": ".a{}", "components/x.md": "# x" });
  assert.ok(has(e, "doku", "AGENTS.md", "x"), e.join("\n"));
});

test("[ton] Ton, den die Komponente nicht kennt, in Doku und Pattern-Seite", async () => {
  const e = await errorsFor({
    ...comp('.rh-x[data-tone="error"]{color:var(--color-text)}'),
    "components/x.md": '# x\n<p class="rh-x" data-tone="error">a</p><p class="rh-x b" data-tone="danger">b</p>',
    "patterns/index.html": '<span data-tone="brand" class="rh-x">c</span>',
  });
  assert.ok(has(e, "ton", "components/x.md", "rh-x", "danger"), e.join("\n"));
  assert.ok(has(e, "ton", "patterns/index.html", "rh-x", "brand"), e.join("\n"));
  assert.equal(e.filter((x) => x.startsWith("[ton]")).length, 2, e.join("\n"));
});

test("[ton] Komponente ohne Töne und Töne in :is() zählen richtig", async () => {
  const e = await errorsFor({
    ...comp('.rh-x:is([data-tone="error"], [data-tone="danger"]){color:var(--color-text)}'),
    "components/x.md": '# x\n<p class="rh-x" data-tone="danger">a</p><p class="rh-y" data-tone="egal">b</p>',
  });
  assert.deepEqual(e.filter((x) => x.startsWith("[ton]")), []);
});

test("[paket] toter Import", async () => {
  const e = await errorsFor({ "index.css": '@import "missing.css";' });
  assert.ok(has(e, "paket", "missing.css"), e.join("\n"));
});

test("[paket] Import auf Datei, die nicht in files steht", async () => {
  const e = await errorsFor({
    "package.json": JSON.stringify({ files: ["index.css"] }),
    "index.css": '@import "base.css";',
    "base.css": "html{}",
  });
  assert.ok(has(e, "paket", "base.css"), e.join("\n"));
});

test("[paket] url() in fonts.css auf fehlende Datei", async () => {
  const e = await errorsFor({ "fonts/fonts.css": '@font-face{font-family:F;src:url("f.woff2")}' });
  assert.ok(has(e, "paket", "f.woff2"), e.join("\n"));
});

test("parseRules liefert die Selektor-Kette verschachtelter Regeln", () => {
  const rules = parseRules("/* c */ @media (x) { .a { color: red; } } .b{--y:1}");
  assert.deepEqual(rules, [
    { selectors: ["@media (x)", ".a"], declarations: [{ prop: "color", value: "red" }] },
    { selectors: [".b"], declarations: [{ prop: "--y", value: "1" }] },
  ]);
});
