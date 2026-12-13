# Rehof-Designsystem

Gemeinsames Aussehen aller Apps des Rehofs: Tokens, Komponentenklassen und ein JS-Modul,
eingebunden als Paket statt kopiert. Reines CSS ohne Build — die Dateien im Repo *sind* das Paket.

- **Pattern-Library:** <https://derneuerehof.github.io/designsystem/> (jede Komponente, jedes Theme, jede Dichte)
- **Für KI-Agenten:** [AGENTS.md](AGENTS.md) — Regeln, Komponententabelle, Glossar
- **Änderungen:** [CHANGELOG.md](CHANGELOG.md)

Palette „Lehm“ und Typografie (Fraunces) sind gestaltet und begründet in
[docs/design/ENTSCHEIDUNGEN.md](docs/design/ENTSCHEIDUNGEN.md).

## Einbinden

**Mit pnpm (per Git-Tag, kein npm-Registry):**

```sh
pnpm add github:derneuerehof/designsystem#v0.4.0
```

```css
@import "@derneuerehof/designsystem";
@import "./app-tokens.css"; /* App-eigene Tokens nach dem Paket */
```

**Ohne Node (z. B. Django):** das Archiv `designsystem-vX.Y.Z.zip` von der
[Release-Seite](https://github.com/derneuerehof/designsystem/releases) als Ordner unter
`static/` ablegen. Kein CDN — das wäre wieder ein Dritter, der Besucher-IPs sieht.

```django
{% load static %}
<html lang="de">
<link rel="preload" href="{% static 'designsystem/fonts/fraunces-latin.woff2' %}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{% static 'designsystem/index.css' %}">
```

Das `preload` nur in reinem HTML und Django-Templates. Bundler laden die Schrift selbst:
mit Vite genügt der `@import`. Next lädt sie ebenfalls über den Import. Wer zusätzlich das
Vorladen von Next möchte, nutzt `next/font/local` mit der Paketdatei:

```js
import localFont from "next/font/local";
const fraunces = localFont({
  src: "../node_modules/@derneuerehof/designsystem/fonts/fraunces-latin.woff2",
  variable: "--font-fraunces",
  display: "swap",
});
// app-tokens.css: --font-family-base: var(--font-fraunces), "Fraunces Fallback", Georgia, serif;
```

Bottom-Sheet: `import { openSheet, closeSheet } from "@derneuerehof/designsystem/bottom-sheet.js"`.

## Unterstützte Browser

Safari/iOS ab 17, Chrome, Edge und Firefox der letzten zwei Jahre. Geprüft je verwendeter Funktion:

| Funktion | Safari | Chrome/Edge | Firefox | Fehlt sie … |
|---|---|---|---|---|
| OKLCH-Farben | 15.4 | 111 | 113 | — (vorausgesetzt) |
| `color-mix()` | 16.2 | 111 | 113 | — |
| `:has()` | 15.4 | 105 | 121 | — |
| Container Queries | 16.0 | 105 | 110 | — |
| `inert` | 15.5 | 102 | 112 | — |
| `<dialog>`, `showModal()` | 15.4 | 37 | 98 | — |
| `popover` (Toast) | 17.0 | 114 | 125 | — |
| `mask-image` ohne Präfix | 15.4 | 120 | 53 | — |
| Einheit `dvh`, `lh` | 15.4 / 16.4 | 108 / 109 | 101 / 120 | — |
| `transition-behavior: allow-discrete` | 17.4 | 117 | 129 | Toast und Dialog erscheinen ohne Animation |
| `@starting-style` | 17.5 | 117 | 129 | ebenso |
| `text-wrap: balance` | 17.5 | 114 | 121 | Überschriften brechen normal um |
| `text-wrap: pretty` | 26 | 117 | — | Absätze können mit einem einzelnen Wort in der letzten Zeile enden |
| `::selection` | Desktop 1.1, iOS — | 1 | 62 | iOS markiert Text in der Systemfarbe |
| `::backdrop` erbt Custom Properties | 17.4 | 122 | 120 | Dialog ohne abgedunkelten Hintergrund (iOS 17.0–17.3) |
| `overlay` in Transitionen | — | 117 | — | Dialog verschwindet ohne Ausblenden |
| `hyphenate-limit-chars` | — | 109 | — | Safari trennt auch kurze Wörter im Tabellenkopf |
| `closedby` am Dialog | neuere Versionen, nicht iOS 17 | 134 | 141 | Schließen nur per Knopf und Escape |

Alles bis zur Zeile `mask-image` ist ab iOS 17.0 vorhanden; die Zeilen darunter sind reine
Verbesserungen — ohne sie fehlt höchstens eine Bequemlichkeit, nie eine Funktion.

## Entwickeln

```sh
pnpm install
pnpm check          # statische Prüfung: nur erlaubte Tokens, keine Farbliterale, Doku vollständig
pnpm check:browsers # jede CSS-Funktion läuft ab iOS 17.0 – oder steht oben als Verbesserung
pnpm check:api      # api.txt passt zum Code; was gegenüber main wegfällt, nennt CHANGELOG.md
pnpm test:unit      # Prüfskripte und Kontrast-Rechnung
pnpm test:e2e       # Playwright: Kontrast, axe, ARIA-Snapshots, Tippflächen, Verhalten (Chromium + WebKit)
pnpm api:update     # api.txt neu schreiben, nachdem Klassen, Attribute oder Tokens dazukamen/wegfielen
pnpm aria:update    # ARIA-Snapshots neu erzeugen (tests/__aria__/), wenn sich das Vorgelesene gewollt ändert
node scripts/serve.mjs   # Pattern-Library unter http://localhost:4173/patterns/
```

Vergleichsbilder entstehen nur im offiziellen Playwright-Container (gleiche Schriftglättung wie
in der CI): `pnpm screenshots:update`, prüfen mit `pnpm test:e2e:container`. Docker muss laufen.

## Release

1. Prüfen, dass `## Unreleased` im CHANGELOG alles Sichtbare nennt.
2. PR „Release vX.Y.Z“: `version` in `package.json` setzen, `Unreleased` in `## [X.Y.Z] – Datum` umbenennen.
3. Nach grüner CI auf `main` mergen.
4. `git tag vX.Y.Z && git push --tags`.
5. Der Release-Workflow prüft Tag gegen `package.json`, baut das Archiv und legt das GitHub-Release
   an. Apps heben ihren Tag danach bewusst an.

SemVer: Patch korrigiert, Minor fügt hinzu, Major benennt um oder entfernt. Solange `0.x` darf
Minor brechen, Patch nie.

## Herkunft

Die Grundlage stammt aus Wunschzettel und Hofladen. Entwürfe dürfen gern anderswo entstehen —
verbindlich sind sie erst, wenn sie hier landen.

Lizenz: MIT für Code, SIL OFL 1.1 für die Schrift Fraunces (`fonts/OFL.txt`), ISC für die
Lucide-Icons (`icons/LICENSE-lucide.txt`).
