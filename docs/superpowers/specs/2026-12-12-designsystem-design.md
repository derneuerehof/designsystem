# Rehof-Designsystem — Design

Stand: 2026-12-12 · Repo: `github.com/derneuerehof/designsystem` (öffentlich)

> **Ergänzt und in Teilen ersetzt durch** `2026-12-12-designsystem-review-korrekturen-design.md`
> (Korrekturen aus der Impeccable-Review und einer unabhängigen Prüfung). Bei Widerspruch gilt
> jene Spec. **Alle Token-, Klassen- und Dateinamen** stehen abschließend in deren Anhängen A–C;
> Namen in diesem Dokument sind nur noch Herkunft.

## Absicht

Der Rehof baut seine Apps (Buchung, Hofladen, Wunschzettel, künftige) mit einem kleinen
Ehrenamtsteam. Laut Fähigkeitsumfrage (2026-08) hat genau eine Person Web-Frontend-Erfahrung;
die anderen kommen aus Backend, Betrieb und Sicherheit und werden Oberflächen mit KI-Unterstützung
bauen. Verlässlich zugesagt sind 2–10 Stunden pro Person und Monat.

Heute wird das Aussehen in jede App kopiert (Tokens „vendoriert“ aus dem Claude-Design-Projekt
`47cd5a05`) und läuft dort auseinander: Der Hofladen hat einen älteren Token-Stand, der Wunschzettel
hat Kontrast-Korrekturen und eine eigene Schriftskala, die nie zurückgeflossen sind.

Das Designsystem soll:

1. **die verbindliche Quelle** für das Aussehen aller künftigen Apps sein — es löst das
   Claude-Design-Projekt als Ursprung ab;
2. **als Paket eingebunden** werden, nicht kopiert;
3. als **sichtbare Pattern-Library** eine Diskussionsgrundlage sein, die man per Link öffnen kann;
4. **Kontext für KI-Agenten** sein: Eine KI, die an einer App arbeitet, liest eine kurze Datei im
   Paket und weiß, welche Bausteine es gibt und welche Regeln gelten — statt Apps nach Mustern
   zu durchsuchen.

## Ziele

- Ein Paket `@derneuerehof/designsystem`, eingebunden mit pnpm per Git-Tag:
  `pnpm add github:derneuerehof/designsystem#v0.1.0`.
- Unabhängig vom Framework: reines CSS (Tokens + Komponentenklassen), nutzbar in Next, Vite,
  Django-Templates, statischem HTML.
- Je Komponente eine kurze, KI-lesbare Beschreibung mit kopierfertigem HTML.
- Pattern-Library als statische Seite auf GitHub Pages.
- Fraunces selbst gehostet im Paket — keine Anfrage an Google-Server, in keiner App.

## Nicht-Ziele

- **Kein Umbau** von Hofladen oder Wunschzettel. Beide sind nicht aktiv; sie bleiben, wie sie sind.
- **Kein React- (oder anderes Framework-)Paket.** Kommt, wenn eine App es tatsächlich braucht.
- Kein Storybook, kein Tailwind-Preset, kein Build-Schritt, keine Veröffentlichung auf npmjs.
  (Test-Werkzeuge wie Playwright sind reine Entwicklungsabhängigkeiten; Apps bekommen davon nichts.)
- Keine fachlichen Bausteine (Kalender, Wunsch-/Konfliktfarben, CodePad, NumPad,
  Ladencode-Dialog, Audit-Protokoll). Die gehören in ihre App.
- Kein Dark Mode (alle Apps sind heute `color-scheme: light`).

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch läuft)

- Pflege braucht Frontend-Fachwissen oder eine Werkzeugkette, die nur eine Person versteht.
- Werkzeug-Churn: Abhängigkeiten, die regelmäßig Upgrades verlangen.
- Tokens laufen wieder auseinander, weil Apps Dateien kopieren und anpassen.
- Eine App lädt Schriften von Google (LG München I, 3 O 17493/20).
- Kontraste unter WCAG AA (Text 4,5:1, Grafik 3:1).
- Die Agenten-Datei wird so lang, dass sie den Kontext verstopft statt ihn zu entlasten.

## Rahmenbedingungen

- Team-Fähigkeiten und -Zeit wie oben. Hauptnutzer des Pakets ist eine KI, die für jemanden ohne
  Frontend-Erfahrung arbeitet.
- pnpm.
- Eingabefelder schreiben nie kleiner als 16 px (sonst zoomt iOS Safari beim Fokus).
- Mitglieder der Genossenschaft sind nicht jung: Grundschrift 16 px, Touch-Ziele ≥ 44 px.
- Alles im Repo ist öffentlich. Fraunces steht unter SIL OFL und darf mitgeliefert werden.

## Ansätze

| | Ansatz | Abwägung |
|---|---|---|
| A | `@hofladen/ui` herauslösen (React, CSS Modules, Radix, Storybook) | 22 fertige Komponenten mit Tests, aber nur für React, Storybook-Pflege, hängt an einer Person. |
| **B** | **CSS zuerst: Tokens + Komponentenklassen, statische Pattern-Library** | Läuft in jedem Stack, fast keine Werkzeuge. Komponenten müssen einmal in Klassen-CSS gegossen werden. |
| C | Nur Tokens als Paket | Am billigsten, verhindert aber nicht, dass Komponenten auseinanderlaufen; jede App beginnt bei null. |

**Gewählt: B**, ohne React-Hülle. Ausgangspunkt ist der **Wunschzettel** (zuletzt entwickelt,
aktuellster Stand); aus dem Hofladen kommen nur fachfreie Muster dazu. Begründung: Der Stack
künftiger Apps ist offen, und eine KI übersetzt Klassen-HTML in jedes Framework in wenigen Zeilen.

## Was entschieden ist

### Verteilung

- Öffentliches Repo `derneuerehof/designsystem`, Lizenz MIT (Code) bzw. OFL (Schrift).
- Kein Build: Die Dateien im Repo *sind* das Paket. `package.json` mit `name`,
  `version`, `files`, `exports` (`.` → `index.css`, `./tokens.css`, `./components/*`, `./fonts/*`).
- Versionen sind Git-Tags nach SemVer (Details unter *Release-Strategie*).
- Apps ohne Node binden einen Tag-Stand als Ordner ein (Release-Archiv). Kein CDN — das wäre
  wieder ein Dritter, der Besucher-IPs sieht.

### Repo-Aufbau

```
designsystem/
  AGENTS.md            Regeln + Index der Komponenten (kurz; CLAUDE.md verweist darauf)
  README.md            Für Menschen: was, wie einbinden, Link zur Pattern-Library
  index.css            Ein Import für alles (fonts → tokens → base → components)
  tokens/
    primitives.css     Rohpalette und Skalen
    semantic.css       Semantische Tokens + Oberflächen [data-theme]
  base.css             Kleiner Reset, Typografie, Hilfsklassen
  fonts/
    fonts.css          @font-face für Fraunces (variabel, latin-Subset)
    *.woff2
  components/
    button.css + button.md
    …
  patterns/index.html  Pattern-Library (lädt nur ../index.css)
  scripts/check.mjs    Prüfskript (siehe unten)
  scripts/check.test.mjs  Selbsttest des Prüfskripts (node:test)
  tests/               Playwright: axe + Screenshot-Vergleich der Pattern-Library
  .github/workflows/   ci.yml · release.yml · update-screenshots.yml
  .github/dependabot.yml
  package.json · pnpm-lock.yaml · CHANGELOG.md · LICENSE
```

### Tokens

- Basis: die Token-Dateien des Wunschzettels (`src/styles/tokens/primitives.css`,
  `semantic.css`, `base.css`) **plus** die allgemeinen Teile von `src/styles/app-tokens.css`:
  - `--neutral-600: #6b6b6b` → `--color-text-muted`
  - `--neutral-750: #3f3f3f` → `--color-text-secondary`
  - Schriftskala `--text-caption … --text-display` (11 · 12 · 14 · 16 · 18 · 20 · 26 · 34)
  - `--font-size-base: 16px`
- **Eine** Schriftskala: `--text-*`. Die alte `--font-size-*`-Skala (10 · 12 · 14 · 15 · 16 · 17 · 20 · 22 · 40)
  entfällt, bis auf `--font-size-base`.
- Wunsch-, Konflikt- und Sperrfarben (`--color-wish-*`, `--color-conflict-*`, `--color-sperr-*`)
  bleiben im Wunschzettel. Laden-Kachelgrößen (`--size-laden-tile*`, `--font-size-laden-*`) entfallen.
- Oberflächen über `data-theme` auf `<html>`: ohne Attribut (Ziegelrot, 48 px Touch — wie in der
  Quelle), `laden` (52 px), `mobile` (50 px), `admin` (Anthrazit statt Ziegelrot, 48 px).
- **Status ist generisch** *(Entscheidung Claude)*: Die fachlichen Status-Tokens
  (`--color-status-gast/mitglied/aktiv/offen/bezahlt/storniert/akzeptiert/abgelehnt/…`) entfallen.
  Stattdessen Töne `neutral · brand · success · warning · error · info` mit je `-soft`/`-strong`.
  Die App ordnet ihren Status einem Ton zu („bezahlt“ → `success`). Ebenso entfallen
  Sidebar- und Avatar-Tokens (keine Komponente in v0.1). Fehlende semantische Info-Tokens
  (`--color-info-soft/-strong`) werden ergänzt, damit kein Banner ein Primitiv braucht.
- Werte, die AA verfehlen (z. B. heutiges `status-inaktiv-fg` mit 3,17:1), werden korrigiert,
  nicht übernommen.
- Animationen als Tokens bzw. benannte Keyframes aus dem Wunschzettel (`rh-pop`, `rh-fade-in`,
  `rh-sheet-in`, `rh-toast`, `rh-skeleton`), alle respektieren `prefers-reduced-motion`.
- Die ausführlichen Begründungskommentare (Kontrastwerte, iOS-Zoom) wandern mit — sie sind
  genau der Kontext, den eine KI sonst nicht hat.

### Komponenten (v0.1)

Präfix `rh-`. Varianten als `data-*`-Attribute (`data-variant`, `data-tone`, `data-size`),
nicht als Klassenkombinationen.

Was Komponenten-CSS verwenden darf *(Entscheidung Claude)*:

- **Farben nur semantisch** (`--color-*`). Verboten: Farb-Primitive (`--brick-*`, `--neutral-*`,
  `--green-*`, `--red-*`, `--amber-*`, `--blue-*`, `--rose-*`, `--cyan-*`) und Hex/rgb-Werte.
- **Skalen direkt**: `--space-*`, `--radius-*`, `--text-*`, `--font-weight-*`, `--line-height-*`,
  `--shadow-*`, `--ring-*`, `--motion-*`. Eine Skala ist schon die Entscheidung; ein semantischer
  Zwischenlayer für Abstände wäre nur mehr öffentliche API ohne Nutzen.
- **Größen über `--size-*`**: Touch-Höhe, Eingabehöhe. Freie Pixelwerte nur für Ränder (1–2 px).
  Braucht eine Komponente ein festes Maß, das keine Skala trifft, bekommt sie ein `--size-*`-Token
  in `semantic.css`.
- **Button-Höhen**: `sm` = `--size-input` (44 px, statt 40 px im Wunschzettel), `md` = `--size-touch`
  (folgt der Oberfläche), `lg` = `--space-13` (52 px). Nichts Tippbares unter 44 px.

| Komponente | Element | Quelle |
|---|---|---|
| Button (`primary/secondary/ghost` × `brand/neutral/danger` × `sm/md/lg`) | `<button>`, `<a>` | Wunschzettel `ds/Button` |
| Feld: Label, Eingabe, Hinweis, Fehler | `<label>`, `<input>`, `<textarea>` | Hofladen `FormField`/`Input`, Wunschzettel `globals.css` |
| Select | natives `<select>` | Wunschzettel `ds/Select` |
| Checkbox, Switch | `<input type="checkbox">`, `role="switch"` | Switch: nur das Aussehen von Hofladen `Switch` (dort ein Radix-`button[role=switch]`); Checkbox hat keine Quell-Komponente, neu gebaut |
| Card | `<article>`/`<section>` | Hofladen `Card` |
| Pill | `<span>` | Hofladen `Pill` — generische Töne, keine Fach-Status-Tokens |
| Banner (`error/warning/info/success`) | `<div role="status|alert">` | Wunschzettel `ds/Feedback` |
| EmptyState | `<div>` | Wunschzettel `ds/Feedback` |
| Toast | `popover` | Wunschzettel `ds/Feedback` (dort ein Portal-`div` mit `role="status"`; Technik s. Korrektur-Spec F44) |
| Dialog | `<dialog>` + `showModal()` | Hofladen `Dialog` |
| BottomSheet | Overlay-`<div>` (siehe unten) | Wunschzettel `ds/BottomSheet` |
| Tabs als Navigation | Links mit `aria-current` | nur das Aussehen von Hofladen `Tabs` (dort eine Radix-Tablist mit `role=tab` und festem `aria-label`) |
| Spinner, Skeleton | `<span>`, `.rh-skeleton` | Hofladen `Spinner`, Wunschzettel |
| Nur für Screenreader | `.rh-nur-vorlesen` | Wunschzettel |

Verhalten liefert der Browser (`<dialog>`, `popover`, `<select>`, `<details>`). Wo ein Muster
JavaScript braucht (Dialog öffnen, Toast nach 6 s schließen), zeigt die `.md` den nötigen Aufruf
als kurzes Vanilla-JS-Snippet; das Paket selbst enthält **kein JavaScript**.

Jede `components/<name>.md` hat dieselbe Gliederung, höchstens ~60 Zeilen:
Zweck (1 Satz) · HTML-Snippet · Varianten · Barrierefreiheit · Tu / Lass.

### AGENTS.md

Höchstens ~150 Zeilen. Inhalt: was das Paket ist; Einbinden (1 Zeile CSS); die Regeln
(nur semantische Tokens, kein Hex, Touch-Höhe über `--size-touch`, Eingaben ≥ `--text-lg`,
deutsche Beschriftungen, nie Google Fonts, App-eigene Tokens in eine eigene Datei *nach*
`index.css`, abgeleitet statt erfunden); eine Tabelle aller Komponenten mit einem Satz Zweck und
Pfad zur `.md`; wie man eine neue Komponente oder ein neues Token hinzufügt; Versionierung.
Apps schreiben in ihre eigene AGENTS.md nur:
`Design: node_modules/@derneuerehof/designsystem/AGENTS.md lesen.`

### Pattern-Library

- `patterns/index.html`: eine statische Seite, lädt nur `../index.css`. Zeigt Farbtokens mit
  Kontrastwert, Schriftskala, Abstände/Radien, jede Komponente in allen Varianten und Zuständen
  (hover, focus, disabled, Fehler), dazu je das HTML-Snippet.
- Umschalter für `data-theme` (wenige Zeilen Inline-JS, nur auf dieser Seite).
- GitHub Pages, veröffentlicht vom Release-Workflow (siehe *CI/CD*) →
  `derneuerehof.github.io/designsystem/`. Die Seite zeigt also immer die zuletzt veröffentlichte
  Version, die Apps auch installieren können; die Versionsnummer steht sichtbar oben.
- Gedacht als Diskussionsgrundlage: Wer etwas ändern möchte, verlinkt die Stelle in einem Issue.

### Prüfskript

`pnpm check` → `node scripts/check.mjs`, ohne Abhängigkeiten. Es schlägt fehl, wenn

1. in `components/*.css` ein Hex-/rgb-Wert oder ein Farb-Primitiv vorkommt (Liste oben);
2. ein festgelegtes Text/Fläche-Paar aus `semantic.css` unter 4,5:1 fällt (Liste der Paare im Skript);
3. eine Komponente ohne `.md` existiert oder in `AGENTS.md` fehlt.

Außerdem prüft es, dass jeder `@import`/`url()` in `index.css` und `fonts/fonts.css` auf eine
Datei zeigt, die im Paket landet (`files` in `package.json`) — sonst fehlt in Apps still eine Datei.
`scripts/check.test.mjs` füttert das Skript mit kleinen Beispielen (Hex in Komponente, zu
schwacher Kontrast, fehlende `.md`, toter Import) und stellt sicher, dass es jeweils anschlägt.

### Release-Strategie

- **SemVer über Git-Tags** `vX.Y.Z`; `version` in `package.json` stimmt immer mit dem Tag überein.
  - **Patch:** Fehlerkorrektur ohne sichtbare API-Änderung (z. B. Kontrast korrigiert, Fokusring
    repariert).
  - **Minor:** Neues hinzugefügt (Komponente, Token, Variante), nichts entfernt.
  - **Major:** Ein Token, eine Klasse oder ein `data-*`-Wert wird umbenannt oder entfernt, oder ein
    Standardwert ändert sich spürbar (z. B. Touch-Höhe).
  - Solange `0.x`: Minor darf brechen, Patch nie. `1.0.0`, sobald die erste neue App das Paket in
    Produktion nutzt.
- **Erst veralten, dann entfernen** (ab 1.0): Ein umbenanntes Token bleibt eine Minor-Version lang
  als Alias stehen (`--alt: var(--neu); /* veraltet seit 1.3, entfällt in 2.0 */`). `pnpm check`
  listet veraltete Aliase als Warnung.
- **CHANGELOG.md** nach „Keep a Changelog“: oben `## Unreleased`, Abschnitte *Hinzugefügt ·
  Geändert · Behoben · Entfernt*, bei Major zusätzlich *Migration* mit konkreten Suchen-und-Ersetzen-
  Schritten — die liest im Zweifel eine KI, also so schreiben, dass sie sie ausführen kann.
  Jeder PR mit sichtbarer Wirkung ergänzt `Unreleased`.
- **Ablauf eines Releases** (von Hand, in fünf Minuten machbar, ohne Release-Werkzeug):
  1. PR „Release vX.Y.Z“: `version` in `package.json` setzen, `Unreleased` in `## [X.Y.Z] – Datum`
     umbenennen.
  2. Nach dem Merge auf `main`: `git tag vX.Y.Z && git push --tags`.
  3. Den Rest erledigt der Release-Workflow.
- **Releases nur von `main`.** `main` ist geschützt: Änderungen nur per PR, CI muss grün sein.
  Ein Review ist erwünscht, aber nicht Pflicht (kleines Team); ein PR, der etwas entfernt oder
  umbenennt, braucht ein Review.
- **Apps pinnen genau einen Tag** (`#v0.3.1`) und heben bewusst an, mit Blick ins CHANGELOG.
  Kein automatisches Nachziehen in den Apps.

### CI/CD

Alles in GitHub Actions, Node-LTS und pnpm über `packageManager` in `package.json` (Corepack).

**`ci.yml`** — bei jedem PR und jedem Push auf `main`:

1. `pnpm install --frozen-lockfile`
2. `pnpm check` — Token-Regeln, Kontrastpaare, Doku-Vollständigkeit, Paketinhalt
3. `pnpm test:unit` — `node --test scripts/` (Selbsttest des Prüfskripts)
4. `pnpm test:e2e` — Playwright gegen die Pattern-Library, ausgeliefert von einem statischen
   Server, je Oberfläche (`default`, `laden`, `mobile`, `admin`) und je Breite (390 px, 1280 px):
   - **Barrierefreiheit:** `@axe-core/playwright`, null Verstöße (WCAG 2.1 AA).
   - **Verhalten:** Dialog öffnet per `showModal()` und schließt mit Escape, Fokus kehrt zurück;
     Bottom-Sheet-Snippet hält den Fokus im Sheet; Toast-`popover` erscheint; Tabs-Links tragen
     `aria-current`; jedes tippbare Element ist ≥ 44 px hoch, jedes Eingabefeld schreibt ≥ 16 px.
   - **Screenshot-Vergleich:** je Komponentenabschnitt der Pattern-Library ein Bild pro Oberfläche
     und Breite (`toHaveScreenshot`). Die Vergleichsbilder liegen im Repo und werden nur im
     offiziellen Playwright-Container erzeugt, damit Schrift-Rendering nicht zwischen Rechnern
     abweicht. Bei Abweichung hängt die CI die Diff-Bilder als Artefakt an den PR — so sieht auch
     jemand ohne Frontend-Erfahrung, was sich optisch ändert.
5. `pnpm pack --dry-run` — die Dateiliste des Pakets enthält `index.css`, `tokens/`, `components/`,
   `fonts/`, `AGENTS.md` und nichts aus `tests/` oder `patterns/`.

**`update-screenshots.yml`** — von Hand startbar auf einem PR-Branch: erzeugt die
Vergleichsbilder im Container neu und committet sie auf den Branch. Gewollte optische Änderungen
werden so mit einem Klick angenommen, und die neuen Bilder sind im PR-Diff sichtbar.

**`release.yml`** — bei Push eines Tags `v*`:

1. Prüft: Tag entspricht `version` in `package.json`, der Tag-Commit liegt auf `main`, und
   `CHANGELOG.md` hat einen Abschnitt für die Version.
2. Führt dieselben Schritte wie `ci.yml` aus.
3. Erstellt ein GitHub Release mit dem CHANGELOG-Abschnitt als Text und dem `pnpm pack`-Archiv
   als Anhang (für Apps ohne Node).
4. Veröffentlicht die Pattern-Library auf GitHub Pages (`actions/deploy-pages`).

**`dependabot.yml`** — monatlich, gruppiert: GitHub Actions und Entwicklungsabhängigkeiten
(Playwright, axe). Laufzeit-Abhängigkeiten gibt es keine.

### Herkunft

Das Claude-Design-Projekt `47cd5a05` wird nicht mehr als Quelle gepflegt. Ein Satz im README
hält fest, dass Entwürfe gern anderswo entstehen dürfen, verbindlich aber erst sind, wenn sie
hier landen.

## BottomSheet: erprobtes Overlay in v0.1

Der Wunschzettel hat das Sheet absichtlich **nicht** als `<dialog>` gebaut: Safari auf iOS
scrollte darin unzuverlässig, und die Animation von unten fehlte. Weil niemand vor v0.1 auf einem
echten iPhone testen kann, *(Entscheidung des Auftraggebers, 2026-12-12)*:

- **v0.1** liefert das CSS für ein Overlay-`<div>` (Scrim + Panel, Einblendung `rh-sheet-in`).
  Die `bottom-sheet.md` beschreibt, was die App dazu leisten muss — Fokus ins Sheet, Fokus-Falle,
  Escape schließt, Scroll-Sperre am `<body>`, Rendern direkt unter `<body>` (sonst bricht ein
  animierter Vorfahre `position: fixed`), gestapelte Sheets — mit einem kurzen Vanilla-JS-Snippet.
  Vorbild: `wunschzettel/src/components/ds/BottomSheet.tsx`.
- **Später:** eine `<dialog data-variant="sheet">`-Variante (Top Layer, `@starting-style`), sobald
  sie auf aktuellem iOS getestet ist: langes Formular, Scrollen, Tastatur. Das ist kein Breaking
  Change, solange die Overlay-Klassen bleiben.
- Der normale **Dialog** bleibt `<dialog>` + `showModal()` (kurzer Inhalt, kein Scroll-Problem).

## Dem Bauenden überlassen

- Genaue CSS-Werte je Komponente — portiert aus den Inline-Styles des Wunschzettels bzw. den
  CSS Modules des Hofladens, umgestellt auf semantische Tokens.
- Subsetting und Dateiaufteilung der Fraunces-Schrift (Achsen `opsz`, `wght`, `SOFT` werden
  gebraucht; `ss01` ist aktiv).
- Aufbau und Gestaltung der Pattern-Library-Seite.
- Welche Text/Fläche-Paare das Prüfskript prüft (mindestens die vier aus `app-tokens.css`).
- YAML-Details der Workflows, Wahl des statischen Servers für die Tests, Toleranzschwelle des
  Screenshot-Vergleichs.
