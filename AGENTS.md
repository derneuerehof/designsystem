# Rehof-Designsystem — für KI-Agenten

Gemeinsames Aussehen aller Rehof-Apps: Tokens, Komponentenklassen (`rh-*`), ein JS-Modul
(`bottom-sheet.js`). Reines CSS ohne Build. In der App-eigenen AGENTS.md genügt:
`Design: node_modules/@derneuerehof/designsystem/AGENTS.md lesen.`

## Einbinden

```css
@import "@derneuerehof/designsystem";        /* bzw. <link rel="stylesheet" href="…/index.css"> */
@import "./app-tokens.css";                  /* App-eigene Tokens NACH dem Paket */
```

- `<html lang="de">` ist Pflicht — sonst trennt der Browser lange Wörter nicht.
- Schrift vorladen nur in reinem HTML/Django:
  `<link rel="preload" href="…/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>`.
  Mit Bundler (Vite, Next) kein Preload von Hand — siehe README.
- `data-theme` (ohne = Hof · `office`) und `data-density` (`compact` · ohne · `kiosk`)
  stehen **nur auf `<html>`**, nie auf einzelnen Elementen.

## Regeln

- Nur semantische Tokens aus `tokens/semantic.css` (`--color-*`, `--space-*`, `--text-*` …):
  kein Hex, kein `rgb()`, keine Rampen wie `--brick-700`, keine erfundenen Namen.
- App-Tokens leiten sich aus Paket-Tokens ab (`--app-x: var(--color-brand)`), statt Werte zu erfinden.
- Höhen von Bedienelementen über `--size-control-sm|md|lg`, nie feste Pixel.
- Eingaben (`input`, `textarea`, `select`) schreiben in `--text-body` (16 px) — sonst zoomt iOS.
- Tonmodell: Töne `neutral · brand · success · warning · error · info`, je vier Rollen
  `--color-{ton}` (Rand/Icon), `-soft` (Fläche), `-strong` (Text auf soft), `-solid` (volle Fläche,
  Text darauf `--color-on-solid`). Töne bedeuten **Zustand, nie Kategorie**.
- Fokus: jede Komponente zeigt `:focus-visible` als 3-px-Ring in `--color-focus`;
  nie `outline: none` ohne Ersatz. Auf dunklen Flächen `--color-focus: var(--color-focus-inverse)`.
- Tippflächen mindestens 44 × 44 px (Höhe und Breite); ausgenommen Links im Fließtext.
- Gesperrt: lieber aktiv lassen und beim Absenden erklären. Sonst Grund daneben, per
  `aria-describedby` verknüpft; Stil kommt aus den Komponenten, nie `opacity`.
- Sichtbares `<label>` → kein zusätzliches `aria-label`. Icon-only-Knöpfe brauchen `aria-label`.
- Keine Versalien und keine Sperrung; Tabellenköpfe und Eyebrows in Satzschreibung,
  `--text-small`, Gewicht 600, `--color-text-secondary`.
- Destruktiv: gefüllt (`data-tone="error"` ohne Variante) nur im Bestätigungsdialog; der Auslöser
  davor ist `secondary` oder `ghost`. Bei Rot-Grün-Schwäche sind gefüllter Error-Knopf und Marke
  kaum zu unterscheiden. `danger` ist der alte Name für denselben Ton; neu immer `error`.
- Ladezustand: `aria-busy` sperrt nur die Maus — die App ignoriert weitere Klicks, solange es gesetzt ist.
- Wortmarke: Teil 1 immer wörtlich „Neuer Re:hof“, Teil 2 der App-Name; erstes Kind in
  `rh-shell__header`, verlinkt auf die Startseite der App. `<title>`: „Seite · Neuer Re:hof Wunschzettel“.
- Nie Google Fonts oder andere Drittanbieter-URLs — die Schrift liegt im Paket.
- Erlaubt ohne Rückfrage: `:has()`, Container Queries, `color-mix()`, OKLCH, `popover`, `inert`,
  `<dialog>`. `closedby` nur als Verbesserung (ohne Unterstützung bleibt Knopf und Escape).

## Texte (Glossar)

Du-Form · „Abmelden“ (nie „Ausloggen“) · „Abbrechen“ · Gendern mit Doppelpunkt („Freund:innen“) ·
Auslassungspunkte mit Leerzeichen („Speichert …“) · Ladeanzeige „Wird geladen …“.
Beschriftungen kommen von der App; Klassen und Tokens sind englisch, Texte deutsch.

## Overlays — wann was

| Muster | Wann |
|---|---|
| Dialog (`<dialog>` + `showModal()`) | kurze Bestätigung oder Entscheidung, auch destruktiv |
| Bottom-Sheet (`bottom-sheet.js`) | Formulare und längere Inhalte auf dem Telefon |
| SidePanel (`rh-dialog data-variant="side"`) | Detailansicht/Bearbeiten neben einer Liste, Büro |
| Toast (`popover="manual"`) | Bestätigung nach Erfolg, optional „Rückgängig“; nie Fehler |

Destruktiv: Titel als Frage, Primärknopf `data-tone="error"` mit Verb („Wunsch löschen“).
Knöpfe nebeneinander „Abbrechen“ links, Primär rechts. Im Sheet unten immer „Abbrechen“.

## Bottom-Sheet-Modul

```js
import { openSheet, closeSheet } from "@derneuerehof/designsystem/bottom-sheet.js";
openSheet(sheet, { trigger: button });          // Fokus, inert, Scroll-Sperre, Escape
sheet.addEventListener("rh-sheet-close", (e) => e.detail.reason);
```

Keine eigenen Tab-Fallen, Scroll-Sperren oder Escape-Handler bauen. Details: `components/bottom-sheet.md`.

## Layout

Breiten `--width-content|dialog|sheet|sidepanel`. Umbruchpunkte als Konvention (Custom
Properties gehen in Media Queries nicht): **40rem** und **64rem**. Innerhalb von
`rh-shell__main` lieber Container Queries (`@container (min-width: 40rem)`).

## Icons

`icons/*.svg` (Lucide, 24er-Raster, `currentColor`): close, chevron-left, chevron-right,
chevron-down, plus, minus, check, info, warning, error, calendar, user, search, menu, external,
arrow-right. Inline einfügen; Abmelden nie als Icon.

## Komponenten

| Komponente | Zweck | Doku |
|---|---|---|
| Button | Aktion auslösen; Varianten primary/secondary/ghost, Ton brand/neutral/error | components/button.md |
| Feld | Label, Eingabe (`rh-input`), Hinweis, Fehler | components/field.md |
| Select | natives `<select>` mit Pfeil | components/select.md |
| Auswahl | Checkbox/Radio, inline oder als Karte | components/choice.md |
| Switch | Schalter für sofort wirkende Einstellungen | components/switch.md |
| Karte | Fläche für Zusammengehöriges, als `<a>` klickbar | components/card.md |
| Pill | Zustand eines Eintrags in einem Wort | components/pill.md |
| Banner | Hinweis in der Seite, Fehler-Zusammenfassung | components/banner.md |
| Leerzustand | Wenn noch nichts da ist: was als Nächstes tun | components/empty-state.md |
| Details | aufklappbarer Abschnitt | components/details.md |
| Spinner | Ladeanzeige mit Text | components/spinner.md |
| Skeleton | Platzhalter, solange Daten laden | components/skeleton.md |
| Toast | Bestätigung nach Erfolg, optional „Rückgängig“ | components/toast.md |
| Dialog | kurze Entscheidung (`<dialog>` + `showModal()`), SidePanel per `data-variant="side"` | components/dialog.md |
| Bottom-Sheet | Formulare auf dem Telefon; öffnen mit `openSheet()` aus `bottom-sheet.js` | components/bottom-sheet.md |
| Tabs | Navigation zwischen Seiten, Links mit `aria-current` | components/tabs.md |
| Segment-Umschalter | Auswahl innerhalb einer Seite, native Radios | components/segmented.md |
| Wortmarke | „Neuer Re:hof“ + App-Name, erstes Kind im Kopf der Hülle; groß per `data-size="lg"` | components/wordmark.md |
| App-Hülle | Kopfzeile (`topbar`) oder Seitennavigation (`sidebar`) | components/shell.md |
| Tabelle | Daten in Zeilen; Zahlen `data-type="number"`, Beträge `"amount"` | components/table.md |

## Hinzufügen

- **Komponente:** `components/<name>.css` + `<name>.md` (Zweck, Snippet, Varianten,
  Barrierefreiheit, Tu/Lass), Import in `index.css`, Zeile oben in der Tabelle, Abschnitt
  `<section id="<name>" data-component>` in `patterns/index.html`, Tests. `pnpm check` muss grün sein;
  danach `pnpm api:update` und `pnpm aria:update` und beide Diffs lesen.
- **Token:** nur in `tokens/semantic.css`, abgeleitet aus einer Rampe in `tokens/primitives.css`;
  Kontrastziel in den Kommentar, Paar in `tests/contrast.spec.mjs`.

## Versionierung

SemVer über Git-Tags (`vX.Y.Z`). Apps pinnen genau einen Tag und heben bewusst an — vorher
`CHANGELOG.md` lesen; Abschnitt *Migration* enthält ausführbare Suchen-und-Ersetzen-Schritte.
Solange `0.x` darf ein Minor-Sprung brechen, ein Patch nie.
