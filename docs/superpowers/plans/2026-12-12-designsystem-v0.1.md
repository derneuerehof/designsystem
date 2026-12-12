# Rehof-Designsystem v0.1 — Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Das Paket `@derneuerehof/designsystem` (reines CSS + `js/bottom-sheet.js`) mit
19 Komponenten, Pattern-Library, Prüfskript und CI bis zur Release-Reife von v0.1.0 bauen —
mit vorläufigen Token-Werten aus dem Wunschzettel.

**Architecture:** Kein Build: Die Dateien im Repo sind das Paket. Komponenten-CSS nutzt nur
Tokens aus `tokens/semantic.css`; ein abhängigkeitsfreies Node-Skript prüft das statisch.
Alles, was einen Browser braucht (Kontrast, Tippflächen, axe, Verhalten, Screenshots), läuft in
Playwright gegen `patterns/index.html`, ausgeliefert von einem 20-Zeilen-Node-Server.

**Tech Stack:** CSS (OKLCH, `color-mix`, `:has()`, `popover`, `<dialog>`, `@starting-style`),
ein ES-Modul, Node ≥ 22 (`node:test`, `node:http`), pnpm 10, `@playwright/test`,
`@axe-core/playwright`, GitHub Actions, offizieller Playwright-Docker-Container.

**Spec:** `docs/superpowers/specs/2026-12-12-designsystem-design.md` (Haupt-Spec) und
`docs/superpowers/specs/2026-12-12-designsystem-review-korrekturen-design.md` (Korrektur-Spec,
gilt bei Widerspruch; **Anhänge A–C sind die verbindlichen Namen**). Beide lesen, bevor du
einen Task beginnst.

## Global Constraints

- Repo `github.com/derneuerehof/designsystem`, öffentlich; Paketname `@derneuerehof/designsystem`.
- pnpm; `packageManager` in `package.json` = `pnpm@10.29.3`; Node-LTS in der CI.
- Keine Laufzeit-Abhängigkeiten. Entwicklungsabhängigkeiten nur `@playwright/test` und
  `@axe-core/playwright`, exakt gepinnt (ohne `^`).
- Token-, Klassen- und Dateinamen ausschließlich aus Korrektur-Spec Anhang A/B/C.
- Komponenten-CSS: nur Tokens aus `tokens/semantic.css`, keine Farbliterale, keine Dauern außer
  `--motion-*`, Schriftgrößen nur `--text-*`, kein `text-transform: uppercase`.
- `rem` für Schrift, Abstände, Größen; `px` nur für Ränder 1–3 px und Radien.
- Nichts Tippbares unter 44 × 44 px; Eingaben schreiben in `--text-body` (≥ 16 px).
- Klassen-Schema: `rh-<block>`, `rh-<block>__<teil>`, Varianten `data-variant|tone|size`,
  Zustände über native Attribute/ARIA.
- Doku und Beispieltexte deutsch (Du-Form, „Abmelden“, „Abbrechen“, „Speichert …“), API englisch.
- `components/<name>.md`: höchstens ~60 Zeilen, Gliederung Zweck (1 Satz) · HTML-Snippet ·
  Varianten · Barrierefreiheit · Tu / Lass. `AGENTS.md` ≤ ~150 Zeilen.
- Keine Anfrage an Google-Server; Fraunces liegt im Paket.
- Browser: Safari/iOS ≥ 17, Chrome/Edge/Firefox der letzten zwei Jahre.
- **Token-Werte nicht gestalten.** `tokens/primitives.css`, `tokens/semantic.css`, den
  Typografie-Abschnitt von `base.css` und `fonts/` ersetzt später der PR der Design-Sitzung
  (Branch `design/hof-palette`). Bis dahin vorläufige Werte aus Task 2, im Kopfkommentar
  als vorläufig markiert.
- **Stopp-Punkte (Auftraggeber fragen):** Release-Tag `v0.1.0` setzen, GitHub Pages einschalten,
  Branch-Schutz einrichten. Hofladen und Wunschzettel nur lesen, nie ändern.
- Commits enden mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Lange deutsche Komposita** (z. B. „Grundstücksverwaltungsversammlung“) in Button, Pill,
   Kartentitel, Tabellenkopf bei 390 px: kein horizontaler Überlauf, Umbruch statt Abschneiden.
   → Test in Task 5 (`kein Überlauf bei langen Wörtern`).
2. **Browser-Schriftgröße 125 %** bei 390 px: Seite läuft nicht horizontal über, Steuerhöhen
   wachsen mit. → Test in Task 2 (`125 % ohne horizontalen Überlauf`).
3. **Sheet schließen, wenn der Auslöser inzwischen aus dem DOM entfernt wurde:** kein Fehler,
   Fokus landet auf `<body>`. → Test in Task 10.
4. **Reduzierte Bewegung beim Schließen des Sheets:** ohne Ausgangsanimation feuert kein
   `animationend` — das Sheet muss trotzdem verschwinden. → Test in Task 10.
5. **`openSheet` zweimal auf dasselbe offene Sheet:** Stapelzähler und Scroll-Sperre zählen
   nicht doppelt; nach einem `closeSheet` scrollt die Seite wieder. → Test in Task 10.

---

## Dateistruktur

```
designsystem/
  package.json · pnpm-lock.yaml · LICENSE · README.md · CHANGELOG.md · AGENTS.md · CLAUDE.md · .gitignore
  index.css · base.css
  tokens/primitives.css · tokens/semantic.css
  fonts/fonts.css · fonts/fraunces-latin.woff2 · fonts/OFL.txt
  icons/*.svg (16) · icons/LICENSE-lucide.txt
  js/bottom-sheet.js
  components/<name>.css + <name>.md   (19 Komponenten, Anhang B)
  patterns/index.html                 Pattern-Library (je Komponente <section id="<name>" data-component>)
  patterns/contrast.js                Farb- und Kontrastfunktionen (Browser + Node)
  patterns/contrast.test.mjs
  scripts/check.mjs · scripts/check.test.mjs · scripts/serve.mjs · scripts/check-pack.mjs · scripts/in-container.mjs
  tests/*.spec.mjs · tests/__screenshots__/…
  playwright.config.mjs
  .github/workflows/ci.yml · release.yml · update-screenshots.yml · .github/dependabot.yml
```

---

### Task 0: Repo anlegen, Specs als erster Commit

**Files:**
- Create: `.gitignore`

- [ ] **Step 1:** In `/Users/clemens/workspace/personal/rehof/designsystem`: `git init -b main`.
  `.gitignore`: `node_modules/`, `test-results/`, `playwright-report/`, `.impeccable/`, `.DS_Store`.
- [ ] **Step 2:** Commit nur `docs/` und `.gitignore`:
  `git add .gitignore docs && git commit -m "docs: Specs für das Rehof-Designsystem"`.
- [ ] **Step 3:** `gh repo create derneuerehof/designsystem --public --source . --push --description "Gemeinsames Designsystem für die Apps des Rehofs"`.
  Erwartet: `git ls-remote origin main` zeigt den Commit.
- [ ] **Step 4:** Arbeitsbranch: `git switch -c feat/v0.1`. Alle folgenden Tasks committen dorthin.

---

### Task 1: Paketgerüst und Prüfskript

**Files:**
- Create: `package.json`, `LICENSE`, `CHANGELOG.md`, `AGENTS.md` (Gerüst), `CLAUDE.md`, `README.md` (Gerüst),
  `scripts/check.mjs`, `scripts/check.test.mjs`

**Interfaces:**
- Produces: `runChecks(root: string): Promise<{ errors: string[], warnings: string[] }>` aus
  `scripts/check.mjs`; jede Meldung beginnt mit einer Regel-Kennung in eckigen Klammern und nennt
  Datei und Fundstelle. CLI: `node scripts/check.mjs` → Exit 1 bei Fehlern.
- Produces: `parseRules(css: string): Array<{ selectors: string[], declarations: Array<{ prop: string, value: string }> }>`
  (exportiert; `selectors` ist die Kette inkl. At-Rule-Präludien, Kommentare entfernt).
- Produces: `AGENTS.md` mit Abschnitt `## Komponenten` (Tabelle Name · Zweck · Pfad), den spätere
  Tasks je Komponente um eine Zeile `| … | … | components/<name>.md |` ergänzen.

- [ ] **Step 1:** `package.json`: `name` `@derneuerehof/designsystem`, `version` `0.0.0`,
  `license` `MIT`, `type` `module`, `packageManager` `pnpm@10.29.3`, `files` und `exports` exakt
  laut Korrektur-Spec Anhang C, `scripts`:
  `check` → `node scripts/check.mjs`, `check:pack` → `node scripts/check-pack.mjs`,
  `test:unit` → `node --test "scripts/*.test.mjs" "patterns/*.test.mjs"`, `test:e2e` → `playwright test`,
  `test:e2e:container` → `node scripts/in-container.mjs pnpm exec playwright test`,
  `screenshots:update` → `node scripts/in-container.mjs pnpm exec playwright test --update-snapshots --grep @visual`.
  `LICENSE`: MIT, Inhaber „Die Mitwirkenden von derneuerehof/designsystem“, plus Satz „Fraunces:
  SIL Open Font License 1.1, siehe fonts/OFL.txt“. `CHANGELOG.md`: Keep-a-Changelog-Kopf und
  `## Unreleased` mit Abschnitt `### Hinzugefügt`. `CLAUDE.md`: eine Zeile „Lies AGENTS.md.“
  `AGENTS.md`/`README.md`: Überschrift, ein Absatz Zweck, leere Komponententabelle (Inhalt in Task 13).
- [ ] **Step 2: Failing tests** in `scripts/check.test.mjs` (`node:test`, je Test ein temporäres
  Mini-Paket via `fs.mkdtemp` mit `package.json` (files wie Anhang C), `tokens/semantic.css`
  mit `--color-text: #000; --space-1: .25rem; --text-body: 1rem; --text-caption: .8125rem; --motion-fast: 120ms;`,
  `AGENTS.md` und je Test einer fehlerhaften Datei). Je Test genau eine Erwartung:
  - `[token]`: `components/x.css` mit `.a{color:var(--brick-700)}` → Fehler nennt `x.css` und `--brick-700`.
  - `[token]` erlaubt `--_privat`: `.a{--_c:var(--color-text);color:var(--_c)}` → kein Fehler.
  - `[farbe]`: je ein Fall für `#fff`, `rgb(0 0 0)`, `oklch(50% .1 30)`, `white` als Wert → Fehler;
    `color-mix(in oklch, var(--color-text) 20%, transparent)` und `currentColor` → kein Fehler.
  - `[var]`: `base.css` mit `var(--nirgends)` → Fehler.
  - `[dauer]`: `.a{transition:opacity 150ms}` → Fehler; `var(--motion-fast)` → kein Fehler;
    `padding:0.5rem` → kein Fehler.
  - `[fokus]`: `.a:focus{outline:none}` ohne `:focus-visible` in der Datei → Fehler; mit
    `.a:focus-visible{outline:3px solid var(--color-text)}` in derselben Datei → kein Fehler.
  - `[schrift]`: `.a{font-size:14px}` → Fehler; `var(--text-body)` und `inherit` → kein Fehler;
    in `base.css` zusätzlich `html{font-size:100%}` erlaubt.
  - `[caption]`: `.a{font-size:var(--text-caption)}` → Fehler;
    `[data-density="compact"] .a{font-size:var(--text-caption)}` → kein Fehler.
  - `[versal]`: `text-transform: uppercase` → Fehler.
  - `[doku]`: `components/x.css` ohne `x.md` → Fehler; mit `x.md`, aber ohne
    `components/x.md` in `AGENTS.md` → Fehler.
  - `[paket]`: `index.css` mit `@import "missing.css"` → Fehler; mit `@import "base.css"`, wenn
    `base.css` existiert, aber nicht in `files` steht → Fehler.
  - Leeres, korrektes Mini-Paket → `errors` ist leer.
- [ ] **Step 3:** `pnpm test:unit` → alle neuen Tests FAIL (`runChecks` fehlt).
- [ ] **Step 4:** `scripts/check.mjs` implementieren: Regeln laut Korrektur-Spec Abschnitt 8
  („Prüfskript“). Geltungsbereiche: `[token]`, `[farbe]`, `[dauer]`, `[caption]` nur
  `components/*.css`; `[schrift]` in `components/*.css` und `base.css`; `[var]`, `[versal]`,
  `[fokus]` in allen CSS-Dateien des Pakets (`index.css`, `base.css`, `tokens/*.css`,
  `fonts/fonts.css`, `components/*.css`); `[paket]` für `@import` in `index.css` und `url()` in
  `fonts/fonts.css`. Farbliterale nur in Deklarationswerten suchen (nicht in Selektoren).
  Erkennung: Hex `#[0-9a-f]{3,8}\b`, Funktionen `rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color(`,
  Schlüsselwörter `white|black` (`// ponytail: nur white/black; volle Liste der 148 Farbnamen, falls je gebraucht`).
  Dauer: `(?<![\w-])\d*\.?\d+(ms|s)\b`. Warnungen bleiben vorerst leer (veraltete Aliase erst ab 1.0).
- [ ] **Step 5:** `pnpm test:unit` → PASS. `pnpm check` im (noch leeren) Repo → Exit 0.
- [ ] **Step 6:** `pnpm install` (legt Lockfile an; noch keine Abhängigkeiten), Commit
  `feat: Paketgerüst und Prüfskript`.

---

### Task 2: Vorläufige Tokens, Test-Infrastruktur, Pattern-Library-Gerüst

**Files:**
- Create: `tokens/primitives.css`, `tokens/semantic.css`, `index.css`, `patterns/index.html`,
  `patterns/contrast.js`, `patterns/contrast.test.mjs`, `scripts/serve.mjs`,
  `scripts/in-container.mjs`, `scripts/check-pack.mjs`, `playwright.config.mjs`,
  `tests/contrast.spec.mjs`, `tests/a11y.spec.mjs`, `tests/targets.spec.mjs`, `tests/visual.spec.mjs`
- Modify: `package.json` (devDependencies)

**Interfaces:**
- Produces (`patterns/contrast.js`, ES-Modul, in Node importierbar, DOM nur in `toRgba`/`tokenColor`):
  - `toRgba(cssColor: string): [r, g, b, a]` — 0–255, a 0–1; malt auf ein 1×1-Canvas und liest
    `getImageData` (Browser rechnet OKLCH, `color-mix`, Gamut selbst).
  - `tokenColor(name: string): [r, g, b, a]` — löst `var(name)` über ein Probe-Element unter
    `<body>` auf.
  - `composite(fg, bg): [r, g, b, 1]`, `relativeLuminance(rgb): number`,
    `contrastRatio(fg, bg): number` (verrechnet Alpha von `fg` über `bg`),
    `deltaEOklab(a, b): number`.
  - Tests rufen die Browser-Funktionen über
    `page.evaluate(async (n) => (await import("/patterns/contrast.js")).tokenColor(n), name)` auf;
    `contrastRatio`/`deltaEOklab` importieren sie direkt in Node.
- Produces: Pattern-Seite liest `?theme=office|…` und `?density=compact|kiosk` per Inline-Skript im
  `<head>` und setzt `data-theme`/`data-density` auf `<html>`; Umschalter oben ändern die URL.
  Jede Komponente bekommt später `<section id="<name>" data-component>` mit `<h2>`, Demo und
  `<pre><code>`-Snippet. Oben steht die Version (per `fetch("../package.json")`).
- Produces: Server `node scripts/serve.mjs [port=4173]` liefert das Repo-Wurzelverzeichnis statisch
  aus (MIME für html, css, js, mjs, json, svg, woff2).
- Produces: `node scripts/in-container.mjs <befehl…>` startet `<befehl>` im Container
  `mcr.microsoft.com/playwright:v<version>-noble`, Version aus
  `node_modules/@playwright/test/package.json`, Repo gemountet unter `/work`, vorher
  `corepack enable && pnpm install --frozen-lockfile`.

- [ ] **Step 1:** `pnpm add -D -E @playwright/test @axe-core/playwright`; `pnpm exec playwright install chromium webkit`.
- [ ] **Step 2: Failing unit test** `patterns/contrast.test.mjs`:
  `contrastRatio([255,255,255,1],[0,0,0,1])` ≈ 21 (±0,01);
  `contrastRatio([0x88,0x88,0x88,1],[255,255,255,1])` ≈ 3,54 (±0,01);
  `contrastRatio([0,0,0,0.5],[255,255,255,1])` = Kontrast von `[128,128,128]` auf Weiß (±0,05);
  `deltaEOklab([0xb8,0x40,0x20,1],[0x99,0x1b,0x1b,1])` ≈ 0,096 (±0,002).
  `pnpm test:unit` → FAIL; dann `patterns/contrast.js` implementieren → PASS.
- [ ] **Step 3: Vorläufige Tokens schreiben.** Kopfkommentar beider Dateien:
  „VORLÄUFIG — Werte aus dem Wunschzettel, Namen nach Korrektur-Spec Anhang A. Wird durch den PR
  der Design-Sitzung (Branch design/hof-palette) ersetzt.“ Die Begründungskommentare aus
  `wunschzettel/src/styles/app-tokens.css` (Text-Stufen, iOS-Zoom) wandern mit.
  `primitives.css` — nur Farbrampen, Werte wörtlich aus `wunschzettel/src/styles/tokens/primitives.css`
  und `app-tokens.css`, umbenannt (vorläufig auch Stufen 0 und 750):
  `brick` ← brick (50, 100, 700, 800, 900); `loam` ← neutral (0, 50, 100, 200, 300, 500, 600, 700, 750, 800, 900);
  `olive` ← green (50, 500, 700, 800); `ochre` ← amber (50, 500, 800, 900);
  `crimson` ← red (50, 500, 700, 800); `slate` ← blue (100, 800) und cyan-600 als `slate-600`.
  `semantic.css` — alle Tokens aus Anhang A, Zuordnung (nachgerechnet: erfüllt die ganze
  Kontrast-Matrix):

  | Token | Wert |
  |---|---|
  | bg · surface · surface-muted · skeleton | loam-100 · loam-0 · loam-200 · loam-500 |
  | border · border-control · overlay | loam-200 · loam-600 · `rgba(0,0,0,.5)` |
  | text · text-secondary · text-muted | loam-900 · loam-750 · loam-700 |
  | on-solid · focus · focus-inverse | loam-0 · brick-700 · loam-0 |
  | neutral (base/soft/strong/solid) | loam-500 / loam-100 / loam-750 / loam-800 |
  | brand | brick-700 / brick-50 / brick-900 / brick-700 |
  | success | olive-700 / olive-50 / olive-800 / olive-700 |
  | warning | ochre-800 / ochre-50 / ochre-900 / ochre-800 |
  | error | crimson-800 / crimson-50 / crimson-800 / crimson-700 |
  | info | slate-600 / slate-100 / slate-800 / slate-800 |
  | inverse-surface · -text · -text-muted · -accent · -border | loam-800 · loam-0 · `rgba(255,255,255,.7)` · brick-100 · `rgba(255,255,255,.1)` |

  Skalen und Größen mit den Werten aus Anhang A; offen gebliebene Werte vorläufig:
  `--radius-control` 10px, `--radius-card` 14px, `--radius-sheet` 20px, `--radius-full` 9999px;
  `--shadow-raised` `0 2px 12px color-mix(in oklch, var(--loam-800) 8%, transparent)`,
  `--shadow-overlay` `0 8px 32px …20%`, `--shadow-modal` `0 24px 64px …30%`;
  `--motion-loop` 1s; `--ease-out` `cubic-bezier(0.2, 0.8, 0.2, 1)`, `--ease-in` `cubic-bezier(0.4, 0, 1, 1)`;
  `--line-height-tight/snug/normal` 1 / 1.25 / 1.5; `--font-soft` 50;
  `--font-family-base` `"Fraunces", "Fraunces Fallback", ui-serif, Georgia, serif`.
  `html[data-theme="office"]`: vorläufig nur `--color-brand-soft: var(--loam-50)` (die Werte gestaltet
  die Design-Sitzung). `html[data-density="compact"]` und `html[data-density="kiosk"]`: `--size-control-md`
  2.75rem bzw. 3.5rem **und** `--size-control-lg` neu deklariert.
- [ ] **Step 4:** `index.css` mit den `@import`s laut Anhang C (Komponenten kommen je Task hinzu;
  `fonts.css` und `base.css` ab Task 3). `patterns/index.html`: `lang="de"`, lädt `../index.css`,
  Theme-/Dichte-Umschalter, Abschnitt „Farben“ (Swatch je Farb-Token aus Anhang A mit live
  berechnetem Kontrast gegen `surface` via `contrast.js`), „Schrift“, „Abstände und Radien“.
- [ ] **Step 5:** `playwright.config.mjs`: `webServer` `node scripts/serve.mjs`, `baseURL`
  `http://localhost:4173/patterns/`; Projekte `chromium` und `webkit`; Tests mit `@visual` im Titel
  laufen nur in `chromium` (`grepInvert` im WebKit-Projekt); `expect.toHaveScreenshot`
  `maxDiffPixelRatio: 0.01`; `snapshotPathTemplate` `tests/__screenshots__/{arg}{ext}`.
- [ ] **Step 6: Failing e2e tests** (laufen gegen die Seite, wachsen mit jeder Komponente mit):
  - `tests/contrast.spec.mjs` — für `theme` ∈ {Standard, `office`}: baut die Paare laut
    Korrektur-Spec Abschnitt 8 „Kontrastprüfung“ aus den Token-Namen und prüft jedes mit
    `contrastRatio` gegen sein Ziel; Fehlermeldung nennt Paar, Wert, Ziel. Dazu ΔE
    `--color-brand` ↔ `--color-error` ≥ 0,08 und `--color-skeleton` ≥ 1,3 gegen `surface`/`bg`.
  - `tests/a11y.spec.mjs` — für alle 6 Kombinationen Theme × Dichte und Breiten 390/1280:
    `new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()` →
    `violations` ist `[]`.
  - `tests/targets.spec.mjs` —
    `tippflächen ≥ 44 × 44` je Dichte bei 390 px: sichtbare Elemente aus
    `button, [role="switch"], summary, a[class], label:has(input)`, ausgenommen
    `:where(p, li, td) a:not([class])` → `boundingBox` Breite und Höhe ≥ 43,5;
    `eingaben ≥ 16 px`: alle sichtbaren `input:not([type=checkbox],[type=radio]), textarea, select`
    → `fontSize` ≥ 16; mit `page.addStyleTag({ content: "html{font-size:125%}" })` ≥ 20;
    `125 % ohne horizontalen Überlauf`: bei 390 px und 125 % gilt
    `document.documentElement.scrollWidth <= innerWidth`.
  - `tests/visual.spec.mjs` (`@visual`) — für jede `section[data-component]` je Kombination
    Hof + Standard · Hof + `kiosk` · `office` + `compact` und Breite 390/1280:
    `toHaveScreenshot(\`${id}-${combo}-${breite}.png\`)`; zusätzlich je Abschnitt (nur Hof +
    Standard, 390 px) das erste fokussierbare Element per Tab fokussieren →
    `toHaveScreenshot(\`${id}-fokus.png\`)`.
  Run: `pnpm test:e2e --grep-invert @visual` → Kontrast und axe PASS mit den vorläufigen Werten
  (sonst Zuordnung aus Step 3 prüfen, nicht die Ziele ändern).
- [ ] **Step 7:** `scripts/check-pack.mjs`: führt `pnpm pack --dry-run --json` aus (falls pnpm
  das nicht kann: `npm pack --dry-run --json`) und schlägt fehl, wenn eines fehlt: `package.json`,
  `README.md`, `LICENSE`, `AGENTS.md`, `index.css`, `base.css`, `tokens/primitives.css`,
  `tokens/semantic.css`, `fonts/fonts.css`, `js/bottom-sheet.js`, mindestens ein
  `components/*.css`, `fonts/*.woff2`, `icons/*.svg` — oder wenn etwas unter `tests/`,
  `patterns/`, `scripts/`, `docs/`, `.github/` enthalten ist. (Läuft erst ab Task 10 grün.)
- [ ] **Step 8:** `pnpm check && pnpm test:unit` → PASS. Commit
  `feat: vorläufige Tokens, Kontrast- und Barrierefreiheitstests, Pattern-Library-Gerüst`.

---

### Task 3: Schrift und `base.css`

**Files:**
- Create: `fonts/fonts.css`, `fonts/fraunces-latin.woff2`, `fonts/OFL.txt`, `base.css`
- Modify: `index.css`, `patterns/index.html`
- Test: `tests/base.spec.mjs`

**Interfaces:**
- Produces: `.rh-visually-hidden`; Basisregeln für `html`, `body`, `h1–h3`, `a:not([class])`
  (über `:where`), Formularelemente `font: inherit`.

- [ ] **Step 1: Failing tests** `tests/base.spec.mjs`:
  `Fraunces geladen`: nach `document.fonts.ready` ist `document.fonts.check('16px Fraunces')` true
  und keine Anfrage der Seite geht an einen Host außer `localhost` (`page.on("request")`);
  `Grundschrift folgt dem Browser`: `getComputedStyle(html).fontSize` = `16px`, mit
  `html{font-size:125%}` = `20px`;
  `Überschriften`: `h1/h2/h3` haben `fontSize` 34/26/20 px und `textWrap` `balance`;
  `Fließtext-Links unterstrichen`: ein `a` ohne Klasse in einem `<p>` hat
  `textDecorationLine` `underline` und Farbe = `tokenColor("--color-brand-strong")`;
  `Link-Hover überschreibt keine Klasse`: Farbe eines `a.rh-test` bleibt beim Hover gleich.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Schrift: `fonts/fraunces-latin.woff2` = Kopie von
  `wunschzettel/.next-e2e-0-eingefroren/dev/static/media/b67966e0b83b2cd0-s.p.0fuf3937kiol3.woff2`
  (120 724 Bytes, Latin, Achsen SOFT/opsz/wght; vorläufig — die Design-Sitzung liefert die
  endgültige Datei). Falls `document.fonts.check` damit scheitert: stattdessen
  `fraunces-latin-full-normal.woff2` aus `npm pack @fontsource-variable/fraunces` (gleiche
  Lizenz). `fonts/OFL.txt` = Lizenztext von Fraunces (aus demselben Paket, Copyright „The Fraunces
  Project Authors“). `fonts/fonts.css`: `@font-face` „Fraunces“ (`font-weight 100 900`,
  `font-display: swap`, `url("fraunces-latin.woff2") format("woff2")`, `unicode-range` Latin) und
  „Fraunces Fallback“ (`src: local("Georgia")`, `size-adjust`/`ascent-override`/`descent-override`
  vorläufig 100 %/90 %/22 %, Kommentar: „Messwerte liefert die Design-Sitzung“).
- [ ] **Step 4:** `base.css` in Abschnitten mit genau diesen Kopfzeilen (die Design-Sitzung ersetzt
  später Typografie, Fokus, Links und Auswahl): `/* ══ Reset ══ */` (box-sizing,
  margin 0, `font: inherit` für Formularelemente, `touch-action: manipulation` für Buttons),
  `/* ══ Typografie ══ */` (VORLÄUFIG) (`html { font-size: 100%; color-scheme: light; font-family: var(--font-family-base); line-height: var(--line-height-normal); font-optical-sizing: auto; font-variation-settings: "SOFT" var(--font-soft, 50); font-feature-settings: "ss01"; }`,
  h1–h3 laut Korrektur-Spec F7 + F10, Tabellenzahlen in Task 12), `/* ══ Fokus ══ */` (F34-Regel für `:focus-visible`), `/* ══ Links ══ */` (laut „Links
  (F13, F14)“), `/* ══ Auswahl ══ */` (`::selection` aus `--color-brand-soft`/`--color-text`),
  `/* ══ Hilfsklassen ══ */` (`.rh-visually-hidden`), `/* ══ Animationen ══ */` (`@keyframes rh-pop` und
  `rh-fade-in` aus `wunschzettel/src/app/globals.css` samt Kommentaren, Dauern über `--motion-*`,
  mit `prefers-reduced-motion`-Regel laut F58).
  `index.css`: `fonts/fonts.css` und `base.css` an die Stellen laut Anhang C.
- [ ] **Step 5:** Run `pnpm test:e2e --grep-invert @visual tests/base.spec.mjs` → PASS; `pnpm check` → PASS.
- [ ] **Step 6:** Commit `feat: Fraunces selbst gehostet, base.css`.

---

### Task 4: Icons

**Files:**
- Create: `icons/*.svg` (16), `icons/LICENSE-lucide.txt`
- Modify: `patterns/index.html` (Abschnitt „Icons“, kein `data-component`)

- [ ] **Step 1:** In einem leeren Ordner im Scratchpad `npm pack lucide-static` und entpacken.
  Kopieren und umbenennen (Lucide-Name → Dateiname): x→close, chevron-left, chevron-right,
  chevron-down, plus, minus, check, info, triangle-alert→warning, circle-alert→error, calendar,
  user, search, menu, external-link→external, arrow-right. `LICENSE-lucide.txt`: ISC-Text aus dem
  Paket plus Zeile „Pfade übernommen aus lucide-static <Version>“.
- [ ] **Step 2:** Jede Datei prüfen: `viewBox="0 0 24 24"`, `stroke="currentColor"`,
  `stroke-width="2"`, `fill="none"`; Lucide-eigene `class`-Attribute entfernen. Verifikation:
  `grep -L 'stroke="currentColor"' icons/*.svg` gibt nichts aus; `ls icons/*.svg | wc -l` = 16.
- [ ] **Step 3:** Pattern-Abschnitt „Icons“ zeigt alle 16 mit Namen. Commit `feat: 16 Icons aus Lucide`.

---

### Task 5: Button

**Files:**
- Create: `components/button.css`, `components/button.md`, `tests/components.spec.mjs`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`

**Interfaces:**
- Produces: `rh-button` laut Anhang B. Die Spinner-Optik bei `aria-busy` ist ein `::before` in
  `button.css` (nicht `rh-spinner`), damit der Button allein funktioniert.
- Produces: `tests/components.spec.mjs` als Sammeldatei für Stil-Assertions; spätere Tasks hängen
  je Komponente einen `test.describe` an.

- [ ] **Step 1: Failing tests** in `tests/components.spec.mjs`, `describe("button")`:
  `Höhen`: `data-size` sm/md/lg haben `min-height` 44/48/56 px (Standard) und 44/44/52 px
  (`compact`), 56/64 px für md/lg in `kiosk`;
  `Primär-Hover`: Hintergrund = `tokenColor("--color-brand-strong")`, Textfarbe bleibt `--color-on-solid`
  (auch für `<a class="rh-button">`, F14);
  `Danger`: primary+danger Hintergrund = `--color-error-solid`, secondary+danger Rand = `--color-error`;
  `aria-busy`: `pointer-events` `none`, `::before` hat `animationName` ≠ `none`;
  `kein Überlauf bei langen Wörtern`: Button mit „Grundstücksverwaltungsversammlung“ in einem
  320 px breiten Container: `scrollWidth <= clientWidth` (gilt sinngemäß auch für Pill, Kartentitel,
  Tabellenkopf — die Tasks 7 und 12 hängen dieselbe Assertion an ihre Abschnitte).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `button.css` laut Korrektur-Spec F27, F34, F35, F40, F41, F10 (Varianten-Matrix
  `primary|secondary|ghost` × `brand|neutral|danger` × `sm|md|lg`, `min-height` statt `height`,
  Umbruch erlaubt, gesperrt laut F42, reduzierte Bewegung laut F58). Pattern-Abschnitt `#button`:
  alle Varianten, Größen, gesperrt, `aria-busy`, ein Link-Button, ein langes Wort. `button.md`
  laut Gliederung (inkl. Snippet für den Ladezustand: App setzt `aria-busy` und den Text).
  `AGENTS.md`-Zeile, `CHANGELOG.md`: „Button“ unter Hinzugefügt.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Button`.

---

### Task 6: Formular: Feld, Select, Auswahl, Switch

**Files:**
- Create: `components/{field,select,choice,switch}.{css,md}`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`, `tests/components.spec.mjs`

**Interfaces:**
- Consumes: `icons/chevron-down.svg` (Select-Pfeil per `mask-image: url("../icons/chevron-down.svg")`),
  `icons/error.svg` (Fehlertext-Icon), `.rh-button` (Feld neben Button im Pattern).

- [ ] **Step 1: Failing tests** `describe("formular")`:
  `Feldrand`: `.rh-input`-Randfarbe = `--color-border-control`; mit `aria-invalid="true"` =
  `--color-error`; `.rh-field__error` hat `fontSize` 14 px und Farbe `--color-error-strong`;
  `Feld und Button bündig`: `.rh-input`, `.rh-select select` und `.rh-button[data-size=md]` gleich hoch
  in allen drei Dichten;
  `Select-Pfeil ohne Hex`: der Pfeil (`.rh-select::after`) hat `maskImage` ≠ `none` und
  `backgroundColor` = `--color-text-muted`;
  `Auswahl-Label klickbar`: Klick auf den Text von `.rh-choice` setzt das Radio auf `checked`;
  `Switch`: `input[role=switch]` schaltet per Leertaste um;
  `gesperrt`: gesperrte Eingabe hat Hintergrund `--color-surface-muted`, `opacity` 1.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** CSS laut Korrektur-Spec F11, F25, F35, F42, F43, F54, F55, F56 und Anhang B.
  `rh-choice` mit `data-variant="card"` (ganze Karte klickbar, `:has(:checked)` zeigt Auswahl mit
  `--color-brand-soft` + Rand). Pattern-Abschnitte `#field` (inkl. Fehlerzustand mit
  `aria-describedby` und Zusammenfassungs-Banner-Beispiel als Text), `#select`, `#choice`
  (Radio-Gruppe in `<fieldset>`, Checkboxen, Karten-Variante), `#switch`. Je `.md`, `AGENTS.md`-Zeilen,
  CHANGELOG.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Feld, Select, Auswahl, Switch`.

---

### Task 7: Inhalt: Karte, Pill, Banner, Leerzustand, Details

**Files:**
- Create: `components/{card,pill,banner,empty-state,details}.{css,md}`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`, `tests/components.spec.mjs`

- [ ] **Step 1: Failing tests** `describe("inhalt")`:
  `Pill-Schrift`: `.rh-pill` `fontSize` ≥ 14 px (Standard), 13 px in `compact`;
  `Pill-Töne`: für alle sechs `data-tone` Text = `--color-{ton}-strong`, Fläche = `--color-{ton}-soft`;
  `Banner ohne Seitenstreifen`: `borderLeftWidth` = `borderRightWidth`;
  `Karte als Link`: `a.rh-card` ist per Tab erreichbar, hat Outline-Breite 3 px bei `:focus-visible`,
  und enthält ein Pfeil-Icon;
  `Details`: Klick auf `summary` setzt `open`, der Pfeil hat danach eine andere `transform`;
  lange Wörter (Assertion aus Task 5) für Pill und Kartentitel.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** CSS laut Korrektur-Spec F9, F10, F21, F45, F46, F61 und Anhang B. Kein
  `container-type` auf `rh-card` (F33). Pattern-Abschnitte `#card`, `#pill`, `#banner` (alle vier
  Töne, `role="status"` bzw. `"alert"`, je mit Icon), `#empty-state` (mit Handlungsaufforderung),
  `#details`. `.md`, `AGENTS.md`, CHANGELOG.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Karte, Pill, Banner, Leerzustand, Details`.

---

### Task 8: Rückmeldung: Spinner, Skeleton, Toast

**Files:**
- Create: `components/{spinner,skeleton,toast}.{css,md}`, `tests/behavior.spec.mjs`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`

**Interfaces:**
- Produces: Pattern-Seite enthält ein Inline-Skript `showToast(el, text)` — dieselben Zeilen, die
  `toast.md` als Snippet zeigt: `el.showPopover()`, Text im nächsten `requestAnimationFrame` in
  das `[role=status]`-Element setzen, nach ≥ 6000 ms `hidePopover()`, Timer pausiert bei
  `mouseenter`/`focusin`.
- Produces: `tests/behavior.spec.mjs` als Sammeldatei für Verhaltenstests (Tasks 9, 11 hängen an).

- [ ] **Step 1: Failing tests** `tests/behavior.spec.mjs`:
  `Toast erscheint`: Klick auf „Toast zeigen“ → `.rh-toast` matcht `:popover-open`, `popover`
  ist `manual`, `[role=status]` enthält den Text;
  `Toast pausiert`: nach Hover bleibt er über 6 s hinaus offen (Uhr per `page.clock`);
  `Toast-Fehlerton gibt es nicht`: in `toast.css` kommt `data-tone="error"` nicht vor (Lesen der Datei);
  `Spinner bei reduzierter Bewegung`: mit `page.emulateMedia({ reducedMotion: "reduce" })` ist
  `animationName` von `.rh-spinner` ≠ `none` und die Animation ändert `opacity`, nicht `transform`
  (Keyframes-Name endet auf `-pulse`); der Text „Wird geladen …“ ist sichtbar;
  `Skeleton`: Hintergrund = `--color-skeleton`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** CSS laut Korrektur-Spec F24, F30, F31, F44, F51, F58, F59, F60 und Anhang B.
  Keyframes heißen `rh-spin`, `rh-spinner-pulse`, `rh-skeleton`, `rh-toast-in`, `rh-toast-out`
  (Wunschzettel-Kommentare zu `rh-toast` und `animation-fill-mode: backwards` mitnehmen). Toast
  als direktes Kind von `<body>` im Pattern; Icon in `--color-inverse-text`; Schließen-Knopf
  `--size-control-sm` quadratisch; `--color-focus: var(--color-focus-inverse)` auf `.rh-toast`.
  `.md`, `AGENTS.md`, CHANGELOG.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Spinner, Skeleton, Toast`.

---

### Task 9: Dialog und SidePanel

**Files:**
- Create: `components/dialog.{css,md}`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`, `tests/behavior.spec.mjs`

- [ ] **Step 1: Failing tests** `describe("dialog")`:
  `öffnet und schließt`: Klick auf Auslöser → `dialog.rh-dialog` hat `open` und ist `:modal`;
  Escape → geschlossen, `document.activeElement` ist der Auslöser;
  `Scroll-Sperre`: solange offen, ist `getComputedStyle(html).overflow` `hidden`, danach nicht;
  `closedby`: nur wenn `"closedBy" in HTMLDialogElement.prototype` — Klick neben einen Dialog mit
  `closedby="any"` schließt ihn, neben einen mit `closedby="closerequest"` nicht (sonst `test.skip`);
  `SidePanel`: `data-variant="side"` ist rechts angedockt (`boundingBox.x + width` = Viewport-Breite
  bei 1280 px), Breite ≤ 28rem;
  `destruktive Bestätigung`: der Primärknopf im Beispiel hat `data-tone="danger"` und ein Verb
  („Wunsch löschen“).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `dialog.css` laut Korrektur-Spec F35, F39, F51 (`@starting-style`,
  `transition-behavior: allow-discrete`), F58, Anhang B; Scrim über `::backdrop` mit
  `--color-overlay`; `html:has(dialog[open]:modal) { overflow: hidden; }` steht in `dialog.css`.
  Pattern-Abschnitt `#dialog`: Bestätigung, destruktive Bestätigung, SidePanel; Öffnen per
  Inline-`showModal()`. `.md` (Snippet, Knopf-Reihenfolge, `closedby`-Regel), `AGENTS.md`, CHANGELOG.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Dialog und SidePanel`.

---

### Task 10: Bottom-Sheet: CSS und `js/bottom-sheet.js`

**Files:**
- Create: `components/bottom-sheet.{css,md}`, `js/bottom-sheet.js`, `tests/bottom-sheet.spec.mjs`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`

**Interfaces:**
- Produces (`js/bottom-sheet.js`, ES-Modul, keine Abhängigkeiten, < 150 Zeilen):
  - `export function openSheet(el: HTMLElement, { trigger }?: { trigger?: Element }): void`
  - `export function closeSheet(el: HTMLElement, reason?: "escape" | "scrim" | "close-button" | "api"): void`
  - Ereignis am Sheet: `CustomEvent("rh-sheet-close", { bubbles: true, detail: { reason } })`,
    gefeuert beim Beginn des Schließens.
  - Verhalten exakt laut Korrektur-Spec Abschnitt 5 (F38): Umhängen nur wenn nötig, `inert` auf
    alle anderen `<body>`-Kinder außer `[popover]` und dem Sheet-Stapel (zuvor schon inerte
    Elemente bleiben inert), Scroll-Sperre mit Zähler, `z-index: calc(var(--z-sheet) + n)` als
    Inline-Stil, Escape nur fürs oberste, Scrim außer bei `data-dismiss="explicit"`,
    `.rh-sheet__close`, Fokus rein/zurück, `data-closing` → `hidden`.
- Consumes: Toast aus Task 8 (für den inert-Test), `icons/close.svg`.

- [ ] **Step 1: Failing tests** `tests/bottom-sheet.spec.mjs` (Pattern-Abschnitt `#bottom-sheet`
  mit Sheet A, darin Auslöser für Sheet B, und einem Toast-Auslöser):
  `öffnet`: nach `openSheet` ist das Sheet sichtbar, `parentElement` ist `<body>`, Fokus im ersten Feld;
  `Fokus bleibt drin`: 20 × Tab → `activeElement` liegt immer im Sheet;
  `Toast bleibt bedienbar`: bei offenem Sheet Toast zeigen und „Rückgängig“ klicken → Klick-Handler lief;
  `Escape schließt nur das obere`: A und B offen, Escape → B `hidden`, A sichtbar, Fokus auf dem Auslöser in A;
  `Scrim`: Klick auf `.rh-sheet__scrim` schließt mit `reason` `scrim`; mit `data-dismiss="explicit"` nicht;
  `Scroll-Sperre`: offen → `body.style.overflow` `hidden`; nach dem letzten Schließen wieder der vorige Wert;
  `Ereignis`: `rh-sheet-close` erreicht `document` (bubbles) mit `detail.reason` `escape`;
  `kein Umhängen`: liegt das Sheet schon unter `<body>`, bleibt es derselbe Knoten an derselben Position;
  `Auslöser entfernt` (Review Focus 3): Auslöser nach dem Öffnen aus dem DOM entfernen, schließen →
  kein `pageerror`, `activeElement` ist `<body>`;
  `reduzierte Bewegung` (Review Focus 4): mit `reducedMotion: "reduce"` ist das Sheet nach
  `closeSheet` binnen 500 ms `hidden`;
  `doppelt öffnen` (Review Focus 5): `openSheet(a)` zweimal, `closeSheet(a)` einmal →
  `body.style.overflow` wieder der vorige Wert, kein Element mehr `inert`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `bottom-sheet.css` (Struktur laut Anhang B, `--width-sheet`, `--radius-sheet`,
  `--shadow-modal`, Eingang `rh-sheet-in`, Ausgang über `[data-closing]`, reduzierte Bewegung nur
  Deckkraft, Schließen-Knopf quadratisch `--size-control-sm`) und `js/bottom-sheet.js`
  implementieren. Vorbild für Kommentare und Stapel-Logik:
  `wunschzettel/src/components/ds/BottomSheet.tsx` (Kommentare zu `position: fixed`/`rh-pop` und
  zur Scroll-Wiederherstellung mitnehmen).
- [ ] **Step 4:** `bottom-sheet.md`: Einbindung als schlichtes HTML (`<script type="module">`),
  React (`createPortal(…, document.body)`, `useEffect` ruft `openSheet`, Listener auf
  `rh-sheet-close` setzt den Zustand) und Django-Template; Regel „Abbrechen unten in
  Daumenreichweite“. `AGENTS.md`, CHANGELOG.
- [ ] **Step 5:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS;
  `pnpm check:pack` → PASS (ab jetzt sind alle Pflichtdateien da).
- [ ] **Step 6:** Commit `feat: Bottom-Sheet mit bottom-sheet.js`.

---

### Task 11: Navigation: Tabs, Segment-Umschalter, App-Hülle

**Files:**
- Create: `components/{tabs,segmented,shell}.{css,md}`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`, `tests/behavior.spec.mjs`, `tests/components.spec.mjs`

- [ ] **Step 1: Failing tests**:
  `Tabs`: genau ein Link in `.rh-tabs` hat `aria-current="page"` und ist optisch hervorgehoben
  (Hintergrund ≠ dem der anderen); Tabs sind `<a>`, nicht `role="tab"`;
  `Segment-Umschalter`: Pfeil-rechts auf dem gewählten Radio wählt das nächste (native Gruppe);
  Tabs und Segmente haben dieselbe `border-radius` und Höhe (`--size-control-md`);
  `Hülle topbar`: bei 390 px liegt `.rh-shell__header` oben, „Abmelden“ ist sichtbarer Text;
  `Hülle sidebar`: bei 1280 px liegt `.rh-shell__nav` links mit Hintergrund `--color-inverse-surface`,
  aktiver Eintrag markiert mit `--color-inverse-accent`, Fokusring dort in `--color-focus-inverse`;
  `.rh-shell__main` hat `containerType` `inline-size`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** CSS laut Korrektur-Spec F16, F33, F34, F35, F56 und Tabelle „Neue Komponenten“.
  Pattern-Abschnitte `#tabs`, `#segmented`, `#shell` (beide Formen als eingebettete Beispiele).
  `.md`, `AGENTS.md`, CHANGELOG.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Tabs, Segment-Umschalter, App-Hülle`.

---

### Task 12: Tabelle

**Files:**
- Create: `components/table.{css,md}`
- Modify: `index.css`, `patterns/index.html`, `AGENTS.md`, `CHANGELOG.md`, `tests/components.spec.mjs`

- [ ] **Step 1: Failing tests** `describe("tabelle")`:
  `Kopf klebt`: `th` hat `position` `sticky`;
  `Zahlen`: Zellen mit `data-type="number"` und `"amount"` sind rechtsbündig; `"amount"` hat
  `fontFamily` = Wert von `--font-family-mono` (Fraunces hat keine Tabellenziffern, F52);
  `Sortierkopf`: `th[aria-sort] > button` ist ≥ 44 × 44 px und fokussierbar;
  `Schrift`: Zellen ≥ 14 px, in `compact` 13 px erlaubt;
  `schmal scrollbar`: bei 390 px hat `.rh-table` `overflowX` `auto` und die Seite selbst läuft
  nicht über; lange Wörter im Kopf (Assertion aus Task 5).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** `table.css` laut Korrektur-Spec F8, F10, F52 und Tabelle „Neue Komponenten“
  (Rand-Schatten beim Scrollen über Hintergrund-Verläufe aus `--color-*`-Tokens, Kopf in
  Satzschreibung, `--text-small`, Gewicht 600, `--color-text-secondary`). Pattern-Abschnitt
  `#table` mit Sortierkopf und Zahlenspalte. `.md`, `AGENTS.md`, CHANGELOG.
- [ ] **Step 4:** Run `pnpm check && pnpm test:e2e --grep-invert @visual` → PASS.
- [ ] **Step 5:** Commit `feat: Tabelle`.

---

### Task 13: Doku fertigstellen und Vergleichsbilder

**Files:**
- Modify: `AGENTS.md`, `README.md`, `CHANGELOG.md`
- Create: `tests/__screenshots__/*.png`

- [ ] **Step 1:** `AGENTS.md` (≤ 150 Zeilen) laut Haupt-Spec „AGENTS.md“ und Korrektur-Spec
  Abschnitt 7: Einbinden (eine CSS-Zeile, `lang="de"`, Preload nur ohne Bundler), Regeln
  (semantische Tokens, `--size-control-*`, Eingaben `--text-body`, `data-theme`/`data-density`
  nur auf `<html>`, App-Tokens in eigener Datei nach `index.css`, Tonmodell, Fokus, Tippflächen,
  gesperrte Elemente, Labels, keine Versalien), Glossar (F47), Overlay-Tabelle (F39),
  Umbruchpunkte 40rem/64rem, Icon-Liste, `bottom-sheet.js`, Komponententabelle (19 Zeilen),
  neue Komponente/neues Token hinzufügen, Versionierung. Verifikation: `wc -l AGENTS.md` ≤ 150.
- [ ] **Step 2:** `README.md`: was, Einbinden (pnpm per Git-Tag
  `pnpm add github:derneuerehof/designsystem#v0.1.0`, Release-Archiv für Apps ohne Node,
  Preload für HTML/Django, `next/font/local` für Next), Link zur Pattern-Library
  `https://derneuerehof.github.io/designsystem/`, Browser-Versionsgrenzen je verwendeter Funktion
  (geprüft gegen iOS 17 — Korrektur-Spec „Unterstützte Browser“), Hinweis auf die vorläufigen
  Token-Werte, Herkunftssatz (Haupt-Spec „Herkunft“), Release-Ablauf in fünf Schritten.
- [ ] **Step 3:** Vergleichsbilder lokal im Container erzeugen: `pnpm screenshots:update`.
  Erwartet: ~133 PNG unter `tests/__screenshots__/`. Dann `pnpm test:e2e:container` → alles PASS.
- [ ] **Step 4:** `pnpm check && pnpm test:unit && pnpm check:pack` → PASS. Commit
  `docs: AGENTS.md und README; Vergleichsbilder`.

---

### Task 14: CI/CD und Pull Request

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/release.yml`,
  `.github/workflows/update-screenshots.yml`, `.github/dependabot.yml`

- [ ] **Step 1:** `ci.yml` (PR und Push auf `main`): Checkout, `actions/setup-node` (LTS),
  `corepack enable`, `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test:unit`,
  `pnpm check:pack`, dann `pnpm test:e2e:container`. Bei Fehlschlag `test-results/` (Diff-Bilder)
  per `actions/upload-artifact` anhängen.
- [ ] **Step 2:** `update-screenshots.yml` (`workflow_dispatch`, `permissions: contents: write`):
  wie CI bis zur Installation, dann `pnpm screenshots:update`, geänderte PNGs auf den
  ausgelösten Branch committen und pushen („chore: Vergleichsbilder aktualisiert“).
- [ ] **Step 3:** `release.yml` (Push von Tags `v*`; `permissions: contents: write, pages: write, id-token: write`):
  prüft Tag = `v` + `version` aus `package.json`, Tag-Commit ist Vorfahre von `origin/main`
  (`git merge-base --is-ancestor`), `CHANGELOG.md` enthält `## [X.Y.Z]`; dann dieselben Schritte
  wie CI; `pnpm pack`; `gh release create` mit dem CHANGELOG-Abschnitt als Text und dem Archiv
  als Anhang; Pattern-Library: `_site/` = Paketdateien + `patterns/` + `package.json` +
  `_site/index.html` (Weiterleitung auf `patterns/`), `actions/upload-pages-artifact` +
  `actions/deploy-pages`. **Pages wird erst nach Freigabe des Auftraggebers eingeschaltet** —
  bis dahin schlägt nur dieser letzte Schritt fehl, und es gibt ohnehin keinen Tag.
- [ ] **Step 4:** `dependabot.yml`: monatlich, zwei Gruppen (`github-actions`, `npm`
  Entwicklungsabhängigkeiten).
- [ ] **Step 5:** Commit `ci: Prüfungen, Release und Vergleichsbilder`; `git push -u origin feat/v0.1`;
  `gh pr create --base main --title "v0.1: Tokens (vorläufig), 19 Komponenten, Pattern-Library, CI"`
  mit Beschreibung (was drin ist, vorläufige Werte, Stopp-Punkte offen, endet mit
  „🤖 Generated with [Claude Code](https://claude.com/claude-code)“).
- [ ] **Step 6:** CI-Lauf beobachten (`gh pr checks --watch`). Erwartet: grün. Rot → Ursache
  beheben (`superpowers:systematic-debugging`), nicht Ziele lockern.
- [ ] **Step 7: Stopp.** Dem Auftraggeber berichten und fragen: PR mergen? Branch-Schutz für
  `main` einrichten? GitHub Pages einschalten? Release-PR „Release v0.1.0“ und Tag setzen?
  Hinweis: Der Design-PR (`design/hof-palette`) sollte nach diesem PR gemergt werden; danach
  `update-screenshots.yml` auf seinem Branch auslösen.
