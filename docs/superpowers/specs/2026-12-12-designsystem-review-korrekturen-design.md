# Rehof-Designsystem — Korrekturen aus der Impeccable-Review

Stand: 2026-12-12 · Ergänzt `2026-12-12-designsystem-design.md` (im Folgenden „Haupt-Spec“).
Grundlage: Impeccable-Review vom 2026-12-12 (Design-Kritik 25/40, technisches Audit Wunschzettel
15/20, Hofladen-UI 11/20, 61 Funde) **und** eine unabhängige Prüfung beider Specs vom selben Tag
(Abschnitt 9). Der Review-Snapshot liegt nur lokal (`.impeccable/` wird nicht eingecheckt);
deshalb steht hinter jeder F-Nummer ein Kurztitel.

## Geltung

Diese Spec gilt **für v0.1** und adressiert **alle 61 Funde**. Wo sie der Haupt-Spec widerspricht,
gilt diese. **Verbindlich für Namen sind die Anhänge A (Tokens), B (Komponenten) und C (Paket);**
was dort nicht steht, existiert nicht. Ausdrücklich ersetzt werden:

| Haupt-Spec sagt | Jetzt gilt | Grund |
|---|---|---|
| Paket enthält kein JavaScript | Genau **ein** JS-Modul: `js/bottom-sheet.js` (ohne Build, ohne Abhängigkeiten) | F38 Sheet-Verhalten als Modul |
| Bottom-Sheet als Overlay + Markdown-Anleitung | Overlay + `bottom-sheet.js` | F38 Sheet-Verhalten als Modul |
| Basis-Palette = Wunschzettel-Primitive | **Warme Hof-Palette** in OKLCH, neu abgeleitet | F17 Palette ableiten, F19 getönte Neutrale, Entscheidung Auftraggeber |
| `data-theme` = `laden` / `mobile` / `admin` | `data-theme` (Palette) + `data-density` (Größe) getrennt | F26 Palette und Größe trennen |
| Admin: Anthrazit statt Ziegelrot | Büro behält Ziegelrot als Marke; Anthrazit nur für die App-Hülle | F15 Büro halb umgefärbt, F16 Sidebar unlesbar, Entscheidung Auftraggeber |
| Schriftskala `--text-*` mit `--text-body` 14 px | Neue Skala, `--text-body` 16 px, alles in `rem` | F1 Fließtext 16 px, F2 Browser-Schriftgröße, F6 Rollennamen |
| Eingaben ≥ `--text-lg`; `--font-size-base` bleibt | Eingaben in `--text-body`; `html { font-size: 100% }`; kein `--font-size-*` | F2 Browser-Schriftgröße, F54 Eingaben 16 px |
| Button `sm` 44 / `md` Touch / `lg` 52 px; `--size-touch`, `--size-input` | `--size-control-sm/md/lg` mit Dichte; `--size-touch`/`--size-input` entfallen | F27 Steuerhöhen |
| Skalen `--radius-*`, `--shadow-*`, `--ring-*` frei nutzbar | Nur die Rollen-Tokens aus Anhang A | F28 Radien nach Rolle, F29 Ebenen |
| Verbotsliste der Farb-Primitive im Prüfskript | Positivliste: Komponenten nutzen nur Tokens aus `tokens/semantic.css` | Abschnitt 9.1 |
| Kontrastpaare im Prüfskript (`check.mjs`) | Kontrast-Matrix im Browser gemessen (Playwright) | Abschnitt 9.4 |
| `exports` mit `./tokens.css` | Paketstruktur laut Anhang C | Abschnitt 9.3 |
| Screenshots je Oberfläche `default/laden/mobile/admin` × 2 Breiten | Reduzierte Matrix, Abschnitt 8 | Abschnitt 9.7 |
| Pill/Status „Status-Tokens existieren schon“ | Generische Töne (wie Haupt-Spec, Abschnitt Tokens) | F22 Status generisch |
| 14 Komponenten | Komponenten-Verzeichnis Anhang B (u. a. Tabelle, App-Hülle, Segment-Umschalter, Auswahl, Details, SidePanel, Icons) | F36 fehlende Komponenten, F37 fehlende Muster |
| Klassen teils deutsch (`rh-nur-vorlesen`) | Klassen- und Token-API englisch, Doku deutsch | F48 Englische API |

## Unterstützte Browser *(Entscheidung Auftraggeber, 2026-12-12)*

- **Safari/iOS ab 17** (iPhone XS von 2018 und neuer), **Chrome, Edge, Firefox** der letzten zwei
  Jahre. Ältere Geräte (z. B. iPhone 8/X mit iOS 16) sind nicht garantiert.
- Funktionen, die darüber hinaus nicht überall verfügbar sind (z. B. `closedby`), nur als
  Verbesserung: Ohne Unterstützung fehlt höchstens eine Bequemlichkeit (hier: Schließen per Klick
  daneben), nie eine Funktion. Der Bauende prüft die genauen Versionsgrenzen jeder verwendeten
  Funktion (OKLCH, `color-mix`, `popover`, `@starting-style`, `transition-behavior`, `:has()`,
  Container Queries, `inert`) gegen diese Liste und hält sie **im README** fest; `AGENTS.md` sagt
  nur, was benutzt werden darf *(Entscheidung Claude: Agenten brauchen Regeln, keine Versionsnummern)*.

## Ziel dieser Korrekturen

Drei Dinge, die die Review gezeigt hat und die das System sonst in jede künftige App kopiert:

1. **Barrierefreiheit, die nur auf dem Papier steht.** Die Haupt-Spec nennt WCAG AA als
   Anti-Ziel, aber Feldränder (1,23:1), Fließtext (14 px), Fokus und Tippziele würden die geplanten
   Prüfungen passieren. Jede Regel hier bekommt deshalb eine Prüfung.
2. **Ein generisches Aussehen.** Ohne Logo wirkt das System wie ein beliebiges SaaS. Die Farbwelt
   soll vom Hof kommen.
3. **Lücken, die KI-Agenten mit Fremdbibliotheken füllen würden** (Tabelle, Hülle, Icons, Sheet).

## Arbeitsteilung bei den Werten *(Entscheidung Auftraggeber, 2026-12-12)*

Die **Werte** in `tokens/primitives.css`, `tokens/semantic.css`, die Typografie in `base.css`
und `fonts/` gestaltet eine eigene Design-Sitzung; sie liefert sie als PR auf dem Branch
`design/hof-palette`. Bis dahin enthält das Repo **vorläufige** Werte aus dem Wunschzettel,
im Kopfkommentar jeder Datei als vorläufig gekennzeichnet. Die **Namen** stehen in Anhang A und
gelten für beide Seiten; der Design-PR tauscht nur Werte. Wo diese Spec „bestimmt der Bauende“
über Farb- oder Schriftwerte sagt, ist die Design-Sitzung gemeint.

---

## 1. Schrift

**F2 Schriftgröße folgt dem Browser.** `html { font-size: 100%; }`. Alle Schrift-, Abstands- und
Größen-Tokens in `rem`; nur Ränder (1–3 px) und Radien in `px`. Wer im Browser 20 px einstellt,
bekommt 20 px.

**F1 + F6 Neue Schriftskala, Rollennamen, Fließtext 16 px.**

| Token | rem | px bei 100 % | Verwendung |
|---|---|---|---|
| `--text-caption` | 0.8125 | 13 | nur in Dichte `compact`: Tabellen-Metadaten. Komponenten-CSS darf es nur in Regeln unter `[data-density="compact"]` verwenden (prüft das Skript) |
| `--text-small` | 0.875 | 14 | Pills, sekundärer Text; im Büro (`office`) auch Label, Hinweis und Fehler am Feld |
| `--text-body` | 1 | 16 | Fließtext **und Eingabefelder**; im Hof auch Label, Hinweis und Fehler am Feld (F9, F13). Darf nie kleiner werden (iOS-Zoom, Kommentar mitnehmen) |
| `--text-lead` | 1.125 | 18 | Einleitungen, Sheet-Untertitel |
| `--text-heading-3` | 1.25 | 20 | h3, Kartentitel |
| `--text-heading-2` | 1.625 | 26 | h2, Sheet-Titel |
| `--text-heading-1` | 2.125 | 34 | h1 |

`--text-lg` und `--font-size-*` entfallen ersatzlos (es gibt noch keine Nutzer des Pakets).
Kleinste Schrift außerhalb von `compact`: 14 px, in `kiosk` 16 px.

**F20 Kasse eine Stufe größer.** In der Dichte `kiosk` (Hofladen-Kasse: im Stehen, auf Armlänge)
wächst jede Rolle um etwa eine Stufe (Faktor ≈ 1,125). `--text-caption` bleibt nur in `compact`.

| Token | rem in `kiosk` | px bei 100 % |
|---|---|---|
| `--text-small` | 1 | 16 |
| `--text-body` | 1.125 | 18 (Eingabefelder damit auch 18) |
| `--text-lead` | 1.25 | 20 |
| `--text-heading-3` | 1.375 | 22 |
| `--text-heading-2` | 1.75 | 28 |
| `--text-heading-1` | 2.375 | 38 |

**F3 Fraunces richtig ansteuern.** `font-optical-sizing: auto` (optische Größe folgt der
Schriftgröße). Nur die SOFT-Achse wird gesetzt, über eine Variable:
`font-variation-settings: "SOFT" var(--font-soft, 50);` — kein festes `opsz` mehr irgendwo.
`ss01` über `font-feature-settings`, getrennt davon. Ob SOFT auch im Fließtext gilt (die Quelle
setzt SOFT nur bei h1–h3) und ob SOFT als Achse mitgeliefert oder fest eingebacken wird
(s. F50), entscheidet die Design-Sitzung.

**F4 + F5 Schriftfamilien.** `--font-family-base` (Fraunces + Fallback, s. F50) und
`--font-family-mono` (`ui-monospace, "SF Mono", Menlo, Consolas, monospace`) für IDs, Codes.
`--font-family-sans/display/numeric` entfallen.

**Fraunces bleibt die einzige Textschrift** *(Entscheidung Claude)*: eine zweite Schrift kostet
Ladezeit und Pflege; die Mindestgrößen oben lösen das Lesbarkeitsproblem kleiner Fraunces.

**F7 Überschriften in `base.css`.** h1 → `--text-heading-1`, h2 → `--text-heading-2`,
h3 → `--text-heading-3`, alle `text-wrap: balance`, Zeilenhöhe `--line-height-snug`.

**F8 Keine Versal-Mikrolabels.** Keine Großbuchstaben mit Sperrung unter `--text-heading-3`.
Tabellenköpfe und Eyebrows: Satzschreibung, `--text-small`, Gewicht 600, `--color-text-secondary`.
Regel in `AGENTS.md`.

**F9 Pills.** Mindestens `--text-small` (14 px); in Dichte `compact` darf `--text-caption` (13 px).

**F10 Lange deutsche Wörter.** `lang="de"` auf `<html>` ist Pflicht (steht in `AGENTS.md` und wird
in der Pattern-Library gesetzt). `hyphens: auto; overflow-wrap: break-word` auf Überschriften,
Karten, Tabellenzellen. Buttons: `min-height` statt `height`, Umbruch erlaubt, kein `nowrap`.

**F52 Tabellen.** `rh-table` mindestens `--text-small`, Zahlen rechtsbündig. Fraunces hat **keine
Tabellenziffern** (kein `tnum`, auch nicht in der Original-Datei), `tabular-nums` wirkt also nicht.
Deshalb *(Entscheidung Claude, nach Hinweis der Design-Sitzung)*: Zellen mit `data-type="number"`
sind rechtsbündig in Fraunces; Spalten, deren Stellen untereinander stehen müssen (Beträge,
Summen), tragen `data-type="amount"` und stehen in `--font-family-mono`.

**F50 Schrift laden.** `font-display: swap`. Eine Fallback-Schrift
`@font-face { font-family: "Fraunces Fallback"; src: local("Georgia"); size-adjust: …; ascent-override: …; descent-override: …; }`
— Werte misst die Design-Sitzung, sodass der Wechsel kaum Layout verschiebt. Variable Fraunces
mit den Achsen `opsz`, `wght` (und `SOFT`, s. F3), Subset Latin (enthält ä ö ü ß).
Größenbudget: **≤ 120 KiB** für die normale Schnittdatei *(Entscheidung Claude: Einheit KiB; die
heutige Wunschzettel-Datei hat 117,9 KiB)*; Kursive, falls gebraucht, als eigene Datei, die erst
bei Bedarf lädt. Wirksamster Hebel, falls das Budget reißt: SOFT fest einbacken statt als Achse.
README und `AGENTS.md` zeigen das `<link rel="preload">` **nur für reines HTML und
Django-Templates**; für Bundler (Vite, Next) zeigt das README die bundler-eigene Einbindung
(z. B. `next/font/local` mit der Paketdatei), weil feste Preload-URLs dort doppelt oder ins
Leere laden *(Entscheidung Claude)*.

**F54 Eingabefelder schreiben in `--text-body`.** Gilt für `input`, `textarea`, `select`.
Geprüft in der CI (s. Abschnitt 8).

---

## 2. Farbe: warme Hof-Palette

### Ansatz

Die Palette wird **in OKLCH neu abgeleitet** (F17 Palette ableiten), nicht von Tailwind
übernommen. Ziegelrot (heute `#b84020`, OKLCH ≈ 0,537 / 0,161 / 35,5) bleibt der Anker der Marke.
Ausgedrückt als Primitive mit stimmiger Nummerierung: gleiche Stufennummer ≈ gleiche Helligkeit
über alle Rampen (50 hellste … 900 dunkelste). Keine Duplikate, keine Stufe, die nur 1,03:1 von
der nächsten entfernt ist. **`tokens/primitives.css` enthält nur diese Farbrampen**; alle Skalen
(Abstände, Schrift, Radien …) stehen in `semantic.css` *(Entscheidung Claude, s. 9.1)*.

| Rampe | Charakter | Richtwert (OKLCH-Farbton) |
|---|---|---|
| `brick` | Marke, Ziegel | ~35 (aus `#b84020` abgeleitet) |
| `loam` (Neutrale) | Lehm/Hafer: Grau mit leichtem Ziegelstich, Chroma 0,005–0,012 | ~60 |
| `olive` | Erfolg | ~130, gedämpft |
| `ochre` | Warnung | ~75 |
| `crimson` | Fehler | ~15–20, **muss sich klar von `brick` unterscheiden** |
| `slate` | Info (Schiefer) | ~250, gedämpft |

Welche Stufen jede Rampe hat, entscheidet die Design-Sitzung; Komponenten sehen Primitive nie.

**F19 getönte Neutrale.** Neutrale sind getönt, nicht rein grau. **F20 ein Info-Ton.** Es gibt
genau einen Info-Ton (`slate`); Cyan entfällt.

**Fehler vs. Marke** *(Entscheidung Claude)*: Ziegelrot und Fehlerrot liegen nah beieinander.
Deshalb: Fehler-Ton zum Karmin hin verschoben, und Fehler erscheinen **nie nur über Farbe** —
immer mit Icon (`icons/error.svg`) und Text. Die Kontrastprüfung verlangt einen Mindestabstand
ΔE (OKLab) ≥ 0,08 zwischen `--color-brand` und `--color-error`. Nur über den Farbton ist das
nicht zu schaffen (Farbton 15 bei gleicher Helligkeit und Chroma ergibt ΔE ≈ 0,057); der Abstand
muss **auch über Helligkeit oder Chroma** entstehen — z. B. L ≈ 0,50, C ≈ 0,19, h 15 ergibt
ΔE ≈ 0,09.

Die Pattern-Library zeigt die Rampen mit live berechneten Kontrastwerten — sie ist die
Diskussionsgrundlage für die Gemeinschaft. Verbindlich sind die Kontrastziele unten, die die
Kontrastprüfung (Abschnitt 8) erzwingt.

### Flächen (F18 Flächen-Reihenfolge)

Reihenfolge der Helligkeit, hell → dunkel: `--color-surface` (Karten) → `--color-bg` (Seite) →
`--color-surface-muted` (zurückgenommene Flächen, gesperrte Felder). `muted` ist also **dunkler**
als `bg`. Das Skeleton hat ein eigenes Token `--color-skeleton` (≥ 1,3:1 gegen `surface` und `bg`,
steht nicht in der Text-Matrix) *(Entscheidung Claude, s. 9.2)*.

### Tonmodell (F12 Tonflächen unter AA, F21 Töne bedeuten Zustand)

Sechs Töne: `neutral · brand · success · warning · error · info`. Jeder Ton hat vier Rollen:

| Token | Rolle | Ziel |
|---|---|---|
| `--color-{ton}` | Rand, Icon, Grafik | ≥ 3:1 auf `surface` und `bg` |
| `--color-{ton}-soft` | Hintergrund für Hinweise, Pills | — |
| `--color-{ton}-strong` | Text auf `-soft` und auf allen Flächen; Linkfarbe (`brand-strong`); Hover-Fläche gefüllter Buttons | ≥ 4,5:1 auf `-soft`, `surface`, `bg`, `surface-muted` |
| `--color-{ton}-solid` | Gefüllte Fläche mit Text in `--color-on-solid` | `on-solid` ≥ 4,5:1 auf `-solid` **und** auf `-strong` |

Regeln in `AGENTS.md`:
- Text steht nie in der Grundfarbe `--color-{ton}`, sondern in `-strong` oder auf `-solid`.
- **Töne bedeuten Zustand**, nie Kategorie. Kategorien (z. B. Priorität) nutzen
  `neutral` plus Text oder Zahl.

### Text und Ränder

- `--color-text` · `--color-text-secondary` · `--color-text-muted` — alle ≥ 4,5:1 auf jeder
  Fläche (`surface`, `bg`, `surface-muted`, `brand-soft`), mit erkennbaren Stufen dazwischen.
  Die Wunschzettel-Begründung „17,4 → 10,5 → 5,3“ wandert als Kommentar mit; sie ist
  Orientierung, keine Prüfregel *(Entscheidung Claude, s. 9.2)*.
- **F11 Steuer-Ränder:** neues Token `--color-border-control` für alles, dessen Rand die Grenze
  eines Bedienelements zeigt (Eingabe, Select, Checkbox, Switch-Schiene, Secondary-Button):
  ≥ 3:1 auf `surface`, `bg`, `surface-muted`. `--color-border` bleibt für Trennlinien und
  Kartenränder (keine Mindestanforderung).
- `--color-focus` s. F34.

### Links (F13 Links ohne Unterstrich, F14 Link-Hover überschreibt Buttons)

Links im Fließtext sind unterstrichen (`text-underline-offset: 0.15em`,
`text-decoration-thickness: 1px`, beim Hover 2px), Farbe `--color-brand-strong`. Basisregeln nur
mit niedriger Spezifität: `:where(a:not([class]))`. Damit überschreibt `a:hover` nie
`.rh-button` oder andere Klassen.

### Inverse Flächen (F16 Sidebar unlesbar, F24 Toast-Kontrast)

Für die dunkle App-Hülle im Büro und den Toast: `--color-inverse-surface`,
`--color-inverse-text` (≥ 4,5:1), `--color-inverse-text-muted` (≥ 4,5:1),
`--color-inverse-accent` (aktive Navigation, ≥ 3:1 auf `inverse-surface`, **nur Markierung, nie
Text** — ein helles Ziegel, nicht `brick-700`, das nur 2,56:1 erreicht), `--color-inverse-border`.
Icons im Toast stehen in `--color-inverse-text`, nicht in Tonfarben *(Entscheidung Claude: die
heutigen Tongrundfarben erreichen auf dunkler Fläche nur 2,2–2,9:1)*.

### Themes (F15 Büro halb umgefärbt)

- **Ohne Attribut:** Hof — warme Flächen, Ziegelrot als Marke.
- **`data-theme="office"`:** Büro — kühlere, ruhigere Flächen (`loam` mit weniger Chroma; ob
  über andere Stufen oder eine eigene Rampe, entscheidet die Design-Sitzung),
  **Ziegelrot bleibt Marke** für Primäraktionen und Links, App-Hülle in Inverse-Tokens.
  Ein eigener `--color-brand-soft` mit ≥ 1,15:1 gegen `surface` plus Rand für ausgewählte
  Zustände, damit „ausgewählt“ sich von Hover unterscheidet.
- **Ring und Schatten aus der Marke abgeleitet:** keine festen Ziegel-rgba-Werte mehr;
  `color-mix(in oklch, var(--color-brand) 12%, transparent)` u. ä.

### Aufräumen (F23 ein Name je Bedeutung, F25 Select-Pfeil, F53 undefinierte Tokens, F57 Primitive in Komponenten)

- **F23** Ein Name je Bedeutung: Text auf gefüllten Flächen heißt überall `--color-on-solid`;
  der Primärknopf nutzt `--color-brand-solid` + `--color-on-solid`. `--color-brand-on`,
  `--color-on-brand`, `--color-text-on-brand`, `--color-surface-warm` (= brand-soft),
  `--color-text-warm`, `--color-online`, alle `--color-status-*`, `--color-sidebar-*`,
  `--size-avatar-*` entfallen *(Entscheidung Claude: `on-brand` und `on-solid` wären zwei Namen
  für dieselbe Bedeutung)*.
- **F25** Select-Pfeil ohne Hex: Icon als `mask-image`, Farbe über `background-color: var(--color-text-muted)`.
- **F53** Jedes `var(--…)` im Paket muss definiert sein — prüft das Skript (im Hofladen verweist
  `--color-error-strong` auf ein nicht definiertes `--red-700`).
- **F57** Komponenten nutzen nur Tokens aus `semantic.css` — prüft das Skript (Positivliste,
  s. 9.1). JS-Schnipsel in den `.md`-Dateien werden nicht gescannt *(Entscheidung Claude:
  Aufwand ohne Nutzen)*.

---

## 3. Theme, Dichte und Skalen

**F26 Palette und Größe getrennt.**

| Attribut | Werte | Wirkung |
|---|---|---|
| `data-theme` | (ohne) · `office` | Farben |
| `data-density` | `compact` · (ohne = standard) · `kiosk` | `--size-control-md`: 44 · 48 · 56 px; in `kiosk` auch `--size-control-sm` 56 px und die Schrift eine Stufe größer (F20) |

Beliebig kombinierbar (Büro am Tablet = `office` + standard; Hofladen-Kasse = Hof + `kiosk`).
Die alten Werte `laden`/`mobile`/`admin` entfallen. **Beide Attribute stehen nur auf `<html>`**
(Regel in `AGENTS.md`): abgeleitete Tokens wie `--size-control-lg` und `color-mix`-Werte werden
dort berechnet, wo sie deklariert sind, und stimmen auf Unter-Containern nicht
*(Entscheidung Claude)*.

**F27 Steuerhöhen.** In `semantic.css`:
`--size-control-sm` = 2.75rem (44, nie kleiner) · `--size-control-md` = laut Dichte ·
`--size-control-lg` = `calc(var(--size-control-md) + 0.5rem)`.
Button `sm/md/lg` → diese drei; Eingabe, Select, Segment-Umschalter → immer `md`, damit ein Feld
neben einem Button bündig sitzt. In `compact` sind `sm` und `md` gleich (44).

**F28 Radien nach Rolle.** `--radius-control` (Buttons, Felder), `--radius-card`,
`--radius-sheet` (Sheet, Dialog), `--radius-full`. Benachbarte Werte unterscheiden sich um
mindestens 4 px.

**F29 Ebenen.** Drei Schatten: `--shadow-raised` (Karte), `--shadow-overlay` (Toast, Popover,
Select-Liste), `--shadow-modal` (Dialog, Sheet) — Schattenfarbe aus `loam`, nicht aus Ziegel.
`z-index`: `--z-sticky` 20 · `--z-overlay` 40 · `--z-sheet` 50 (`bottom-sheet.js` setzt je
gestapeltem Sheet +1 als Inline-Stil). `<dialog>` und `popover` (auch der Toast) liegen im Top
Layer und brauchen keinen; `--z-toast` entfällt *(Entscheidung Claude)*.

**F30 Bewegung.** `--motion-fast` 120 ms · `--motion-base` 200 ms · `--motion-slow` 280 ms ·
`--motion-loop` (Dauer einer Endlosschleife: Spinner-Drehung, Skeleton-Puls) · `--ease-out` ·
`--ease-in`. Eingänge `ease-out`, Ausgänge `ease-in` und kürzer. Keine anderen Dauern in
Komponenten (prüft das Skript) *(Entscheidung Claude: `--motion-loop` statt Ausnahmen)*.

**F32 Abstände.** Durchgehendes 4-px-Raster `--space-1` … `--space-12` in rem, ohne Lücke
(`--space-10` ergänzt). `--space-13` und `--spacing-form-*` entfallen; Formular-Abstände nutzen
`--space-*` direkt. Komponenten-Tokens (`--radius-banner`, `--shadow-banner`,
`--space-banner-inset`) entfallen.

**F33 Layout.** `--width-content` (71.25rem), `--width-dialog` (30rem), `--width-sheet`
(35rem), `--width-sidepanel` (28rem). Responsives Verhalten über Container Queries;
`container-type: inline-size` steht nur auf `rh-shell__main`, **nicht** auf `rh-card` (sonst
fällt eine Karte in Flex-/Inline-Umgebungen auf Breite 0) *(Entscheidung Claude)*. Für
App-Layouts nennt `AGENTS.md` zwei Umbruchpunkte als Konvention: 40rem und 64rem (Custom
Properties gehen in Media Queries nicht).

---

## 4. Komponenten und Zustände

Klassennamen, Teile, Varianten und Zustände aller Komponenten stehen in **Anhang B**.

### Für alle Komponenten

**F34 Ein Fokusring.** Jede `rh-*`-Komponente: `:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }`.
Nie `outline: none` ohne Ersatz. Gilt auch für Tabs, Tabellen-Sortierköpfe, Karten-Links.
*(Entscheidung Claude, nach Prüfer-Hinweis)*: Durch den Abstand von 2 px liegt der Ring auf der
umgebenden Fläche, nicht auf dem Element. `--color-focus` muss deshalb ≥ 3:1 nur gegen die Flächen
erreichen, auf denen er liegt: `surface`, `bg`, `surface-muted` und **alle `{ton}-soft`**
(z. B. Links im Fehler-Banner) — nicht gegen `-solid`-Flächen (dort wäre es nur mit einem fast
schwarzen Ring erfüllbar). Auf dunklen Flächen (App-Hülle, Toast) setzt der Container
`--color-focus: var(--color-focus-inverse)`; die Regel bleibt eine, nur die Variable wechselt.
`--color-focus-inverse` ≥ 3:1 gegen `--color-inverse-surface`.

**F35 Tippflächen.** Alles Tippbare hat eine Fläche von mindestens 44 × 44 px — Höhe **und**
Breite. Konkret: Schließen-Knöpfe (Sheet, Dialog, Toast, SidePanel) = quadratisch
`--size-control-sm`; Checkbox/Radio sichtbar `--size-icon` (1.25rem), aber das ganze Label ist
klickbar und mindestens 44 px hoch; Switch ebenso über sein Label; Tabs, Segmente und
Tabellen-Sortierköpfe `min-height` **und** `min-width: --size-control-sm`. Ausgenommen (wie in
WCAG 2.5.8): Links im Fließtext.

**F40 Hover und Gedrückt.** Hover: Primär → `--color-{ton}-strong` als Fläche (nicht `opacity`);
Secondary/Ghost → `--color-{ton}-soft` als Fläche. Gedrückt (`:active`): eine Stufe dunkler als
Hover, per `color-mix(in oklch, var(--color-{ton}-strong), var(--color-text) 20%)` — kein eigenes
Token *(Entscheidung Claude)*.

Gefährliche Aktionen *(Entscheidung Claude)*: Der Button kennt `data-tone="brand|neutral|danger"`
— `danger` beschreibt die Absicht einer Aktion und nutzt die `--color-error-*`-Tokens. Hinweise,
Pills und Toasts nutzen die sechs Zustands-Töne (`…|error|…`). Beides steht in `button.md`.
Je Variante genau ein Danger-Stil: Primär-Danger = Fläche `--color-error-solid`, Text
`--color-on-solid` (für destruktive Bestätigung im Dialog); Secondary-Danger = Text
`--color-error-strong`, Rand `--color-error`, Hover-Fläche `--color-error-soft`; Ghost-Danger =
nur Text `--color-error-strong`.

**F41 Ladezustand.** `[aria-busy="true"]` auf `rh-button`: Das CSS zeigt einen Inline-Spinner
vor dem Text und setzt `pointer-events: none`. **Die App** setzt `aria-busy`, tauscht den
sichtbaren Text gegen das Verb im Verlauf („Speichert …“) und verhindert erneutes Absenden; die
`.md` zeigt das Snippet. Damit die Breite nicht springt, empfiehlt `button.md` ein `min-width`
in der App *(Entscheidung Claude: CSS kann weder Text tauschen noch Tastatur-Auslösung sperren)*.

**F42 Gesperrte Bedienelemente.** Regel: Lieber aktiv lassen und beim Absenden erklären, was
fehlt. Muss ein Element gesperrt sein, steht der Grund direkt daneben und ist per
`aria-describedby` verknüpft. Gesperrt-Stil über Tokens (`--color-text-muted` auf
`--color-surface-muted`), nicht `opacity: .5`.

**F47 Standard-Texte.** Spinner: „Wird geladen …“. Keine fest eingebauten fachlichen Labels
(Tabs bekommen ihr `aria-label` von der App). Glossar in `AGENTS.md`: Du-Form · „Abmelden“
(nie „Ausloggen“) · „Abbrechen“ · Gendern mit Doppelpunkt (wie im Wunschzettel: „Freund:innen“) ·
Auslassungspunkte mit Leerzeichen („Speichert …“).

**F48 Englische API.** Klassen und Tokens englisch (`rh-visually-hidden` statt
`rh-nur-vorlesen`), Doku und Beispieltexte deutsch.

### Einzelne Komponenten

**F43 Feld mit Fehler.** Die Eingabe trägt `aria-invalid="true"`; `rh-field` reagiert darauf per
`:has([aria-invalid="true"])` (kein eigenes `data-invalid`) *(Entscheidung Claude)*. Rand
`--color-error`; Fehlertext `rh-field__error` unter dem Feld in `--text-small`,
`--color-error-strong`, mit Icon, verknüpft per `aria-describedby` (zusammen mit dem Hinweis).
Kein `role="alert"` je Feld. Beim Absenden: **ein** Zusammenfassungs-Banner oben
(`role="alert"`, Fokus dorthin) mit Links zu den fehlerhaften Feldern.

**F44 Toast.** Ein Design: inverse Fläche, unten mittig, optional Icon (in `inverse-text`),
optionaler Aktions-Knopf (z. B. „Rückgängig“). Töne: `neutral · success · info · warning` —
**kein `error`**: Fehler gehören ans Feld oder in ein Banner. Mindestens 6 s, pausiert bei Hover
und Fokus. Technik *(Entscheidung Claude)*: `popover="manual"` (nicht `auto`, das schließt bei
Klick daneben und schließt andere Popover), als direktes Kind von `<body>`; darin ein
`role="status"`-Element. Die App öffnet den Popover zuerst und setzt den Text im nächsten Frame —
eine Live-Region, die mit ihrem Inhalt zugleich erscheint, wird von VoiceOver sonst oft nicht
angesagt. Das Ausblenden steuert die App; `toast.md` zeigt das Snippet.

**F45 Karte als Link.** `<a class="rh-card">` mit Pfeil-Icon für klickbare Karten; keine
klickbaren `div`. Fokusring nach F34.

**F46 Leerzustand.** `rh-empty-state` mit Platz für eine Handlungsaufforderung; Regel: Ein
Leerzustand sagt immer, was als Nächstes zu tun ist.

**F55 Labels nicht überschreiben.** Ein Bedienelement mit sichtbarem `<label>` bekommt kein
`aria-label` (sonst weicht der vorgelesene Name vom sichtbaren ab). Regel in `AGENTS.md`.

**F56 Auswahl mit Pfeiltasten.** Radio-Gruppen und Segment-Umschalter bestehen aus nativen
`<input type="radio">` — Pfeiltasten und Gruppenlogik liefert dann der Browser.

**F61 Kein farbiger Seitenstreifen.** Banner und Toast mit vollem Rand oder Fläche plus Icon,
nicht mit dickem Rand links.

### Neue Komponenten in v0.1 (F36 fehlende Komponenten, F37 fehlende Muster)

| Komponente | Element | Kern |
|---|---|---|
| Tabelle `rh-table` | `<div class="rh-table">` um `<table>` | Kopf klebt beim Scrollen; Sortierkopf als `<button>` im `<th>`, `aria-sort` am `<th>`; Zahlenspalten rechtsbündig, Beträge in Mono (F52); Zeilenhöhe folgt Dichte; auf schmalen Schirmen horizontal scrollbar mit sichtbarem Rand-Schatten |
| App-Hülle `rh-shell` | `<header>`, `<nav>`, `<main>` | Zwei Formen über `data-variant="topbar|sidebar"`: Kopfzeile (Mitglieder, mobil zuerst) und Seitennavigation (Büro, Inverse-Tokens); aktive Seite per `aria-current="page"`; „Abmelden“ immer als Text |
| Segment-Umschalter `rh-segmented` | `<fieldset>` + Radios | nur für Auswahl **innerhalb** einer Seite (Ansicht umschalten, Filter); ersetzt „Übersicht/Wohnung“ und die Filter-Chips. **Navigation zwischen Seiten bleibt Links** — `rh-tabs` bzw. `rh-shell`-Navigation mit `aria-current`, optisch im selben Stil wie der Segment-Umschalter *(Entscheidung Claude)* |
| Auswahl `rh-choice` | `<label>` mit Radio oder Checkbox | Ein Baustein für Checkbox und Radio, inline oder als Karte (`data-variant="card"`, ganze Karte klickbar, z. B. Priorität). Ersetzt die getrennte „Checkbox“ der Haupt-Spec *(Entscheidung Claude)* |
| Details `rh-details` | `<details>`/`<summary>` | Pfeil dreht sich, Fokusring auf `summary` |
| SidePanel | `<dialog class="rh-dialog" data-variant="side">` | rechts, `--width-sidepanel`, **modal** per `showModal()` wie der Dialog — Fokus, Escape und Scroll-Sperre kommen vom Browser; die Liste dahinter ist solange nicht bedienbar *(Entscheidung Claude: nicht-modale Dialoge bekommen weder Escape noch Fokusführung geschenkt)* |
| Icons `icons/*.svg` | Inline-SVG | 16 Stück: close, chevron-left/right/down, plus, minus, check, info, warning, error, calendar, user, search, menu, external, arrow-right. 24er-Raster, Strich 2 px, `currentColor`. Pfade aus Lucide (ISC-Lizenz) übernommen und im Repo abgelegt — keine Abhängigkeit. Regel: Icon-only-Knöpfe brauchen `aria-label`; Abmelden nie als Icon. Doku als Abschnitt in `AGENTS.md`, keine eigene `.md` |

---

## 5. Overlays und das JS-Modul

**F38 `js/bottom-sheet.js`** — das einzige JavaScript im Paket. Ein ES-Modul ohne Abhängigkeiten
und ohne Build, eingebunden per `import { openSheet, closeSheet } from "@derneuerehof/designsystem/bottom-sheet.js"`
(Export-Zuordnung auf `js/bottom-sheet.js`, Anhang C) oder als `<script type="module">`.

API *(Entscheidung Claude)*:

- `openSheet(el, { trigger } = {})` — `el` ist das `.rh-sheet`-Element (Struktur in Anhang B),
  `trigger` das auslösende Element (Standard: `document.activeElement`).
- `closeSheet(el, reason = "api")`.
- Beim Schließen feuert am Sheet `new CustomEvent("rh-sheet-close", { bubbles: true, detail: { reason } })`
  mit `reason` = `"escape" | "scrim" | "close-button" | "api"`, damit Frameworks ihren Zustand
  nachziehen.

Das Modul übernimmt:

- Sheet beim Öffnen direkt unter `<body>` hängen (sonst bricht ein animierter Vorfahre
  `position: fixed`, s. Wunschzettel-Kommentar zu `rh-pop`) — **nur wenn es nicht schon dort
  liegt**. Frameworks rendern das Sheet selbst unter `<body>` (React: `createPortal(…, document.body)`),
  sonst kollidiert das Umhängen mit ihrem DOM-Abgleich;
- alle anderen Kinder von `<body>` auf `inert` setzen (ersetzt die handgeschriebene Tab-Falle),
  **ausgenommen** Elemente mit `[popover]` (Toast mit „Rückgängig“ bleibt bedienbar);
- Scroll-Sperre am `<body>` mit Zähler für gestapelte Sheets, Wiederherstellung beim letzten
  Schließen; `z-index` je Stapelhöhe;
- Escape schließt nur das oberste Sheet; Klick auf den Scrim schließt, außer das Sheet trägt
  `data-dismiss="explicit"` (Formulare mit Eingaben); Klick auf `.rh-sheet__close` schließt;
- Fokus beim Öffnen aufs erste Feld oder den Titel, beim Schließen zurück zum Auslöser;
- Ausgangsanimation über das Attribut `data-closing`, danach `hidden` — auch wenn keine Animation
  läuft (reduzierte Bewegung), sonst bliebe das Sheet stehen.

Umfang-Richtwert: unter 150 Zeilen. `bottom-sheet.md` zeigt die Einbindung in schlichtem HTML,
React und einem Django-Template. Ein späteres `<dialog>`-Sheet (Haupt-Spec) kann das Modul
ablösen; das Modul bleibt dann bis zur nächsten Major-Version erhalten (Entfernen wäre nach der
Release-Strategie ein Major-Sprung).

**F39 Overlay-Regeln.**

| Muster | Wann |
|---|---|
| Dialog (`<dialog>` + `showModal()`) | kurze Bestätigung oder Entscheidung, auch destruktiv |
| Bottom-Sheet | Formulare und längere Inhalte auf dem Telefon |
| SidePanel | Detailansicht/Bearbeiten neben einer Liste, Büro am Desktop |
| Toast | Bestätigung nach erfolgreicher Aktion, optional mit „Rückgängig“ |

- Destruktive Bestätigung: Dialog, Titel als Frage, Primärknopf im Danger-Stil mit Verb
  („Wunsch löschen“), nie nur „OK“.
- Knopf-Reihenfolge: nebeneinander „Abbrechen“ links, Primär rechts; gestapelt (schmal) Primär
  oben. Im Sheet steht unten immer ein „Abbrechen“ in Daumenreichweite.
- Scroll-Sperre für Dialoge per CSS: `html:has(dialog[open]:modal) { overflow: hidden; }`.
- `closedby="any"` für Dialoge ohne Eingaben, `closedby="closerequest"` für solche mit Eingaben
  (kein Datenverlust durch Klick daneben). Nur Verbesserung: ohne Unterstützung schließt der
  Dialog über Knopf und Escape.

---

## 6. Bewegung

- **F58 Reduzierte Bewegung im Paket.** Jede Komponente bringt ihre eigene
  `@media (prefers-reduced-motion: reduce)`-Regel mit; Verschieben und Skalieren entfallen,
  Ein- und Ausblenden per Deckkraft bleibt (Zustandswechsel bleibt sichtbar). Kein globales
  `animation: none !important`.
- **F31 Spinner bei reduzierter Bewegung:** langsamer Deckkraft-Puls statt Drehung, plus
  sichtbarer Text „Wird geladen …“.
- **F51 Ein- und Ausgänge:** Toast-Keyframes animieren nur Versatz und Deckkraft, nicht die
  Zentrierung. Ausgänge für Toast, Dialog, Sheet, SidePanel (`@starting-style` und
  `transition-behavior: allow-discrete` für `popover`/`dialog`; im Sheet-Modul per `data-closing`).
- **F59 fill-mode** Transform-Animationen mit `animation-fill-mode: backwards`, nie `both`
  (Wunschzettel-Kommentar wandert mit).
- **F60 Fortschrittsbalken** über `transform: scaleX()`, nicht `transition: width`.

---

## 7. Doku für KI-Agenten

`AGENTS.md` (weiterhin ≤ ~150 Zeilen) bekommt zusätzlich: Regeln aus F8 (keine Versalien),
F12/F21 (Tonmodell), F34 (Fokusring), F35 (Tippflächen), F42 (gesperrte Elemente), F55 (Labels)
als kurze Liste; das Glossar aus F47; die Overlay-Tabelle aus F39; die Umbruchpunkte aus F33;
den Hinweis auf `lang="de"` (F10), auf `data-theme`/`data-density` nur auf `<html>` (F26), auf
`bottom-sheet.js` und die Icon-Liste. Die Regeln der Haupt-Spec gelten mit den neuen Namen
(`--size-control-*` statt `--size-touch`, Eingaben in `--text-body`).

---

## 8. Prüfungen (ersetzt bzw. ergänzt Haupt-Spec, Abschnitte Prüfskript und CI/CD)

### Prüfskript `pnpm check` (statisch, ohne Abhängigkeiten)

Schlägt fehl, wenn:

- in `components/*.css` ein Token verwendet wird, das nicht in `tokens/semantic.css` definiert
  ist (Positivliste; erfasst Primitive und Fach-Tokens automatisch, F57) oder ein Farbwert als
  Literal steht (Hex, `rgb()`, `hsl()`, `oklch()`, benannte Farben außer `transparent` und
  `currentColor`);
- ein `var()` im Paket auf ein nirgends definiertes Token zeigt (F53);
- eine Dauer außerhalb `--motion-*` steht (F30);
- `outline: none` ohne `:focus-visible`-Ersatz in derselben Datei steht (F34);
- eine Schriftgröße nicht über `--text-*` gesetzt wird (F1), oder `--text-caption` außerhalb
  einer Regel unter `[data-density="compact"]` vorkommt (F1/F9);
- `text-transform: uppercase` vorkommt (F8);
- eine Komponente ohne `.md` existiert oder in `AGENTS.md` fehlt (Haupt-Spec);
- ein `@import`/`url()` auf eine Datei zeigt, die nicht im Paket landet (Haupt-Spec).

`scripts/check.test.mjs` füttert jede Regel mit einem Beispiel, das anschlagen muss.

### Kontrastprüfung (Playwright, im Browser gemessen) *(Entscheidung Claude, s. 9.4)*

**F49 Kontrast-Matrix statt Einzelpaare.** Ein Playwright-Test lädt `index.css`, löst die Tokens je
`data-theme` im Browser auf (der Browser rechnet OKLCH, `color-mix` und Transparenz selbst um)
und misst über ein Canvas die tatsächlichen sRGB-Werte. Er erzeugt die Paare selbst:

- jeder Text-Token auf jeder Fläche (`surface`, `bg`, `surface-muted`, `brand-soft`) ≥ 4,5:1;
- je Ton: `-strong` auf `-soft`, `surface`, `bg`, `surface-muted` ≥ 4,5:1; `--color-on-solid`
  auf `-solid` und auf `-strong` ≥ 4,5:1; Grundfarbe auf `surface`/`bg` ≥ 3:1;
- **Nicht-Text (F11):** `--color-border-control` ≥ 3:1 auf `surface`, `bg`, `surface-muted`;
  `--color-focus` ≥ 3:1 gegen `surface`, `bg`, `surface-muted` und alle `{ton}-soft`;
  `--color-focus-inverse` und `--color-inverse-accent` ≥ 3:1 gegen `inverse-surface`;
  `inverse-text` und `inverse-text-muted` ≥ 4,5:1 auf `inverse-surface`;
- ΔE (OKLab) Marke ↔ Fehler ≥ 0,08; `--color-skeleton` ≥ 1,3:1 gegen `surface` und `bg`.

Dieselbe Messfunktion nutzt die Pattern-Library, um Kontrastwerte live anzuzeigen.

### Playwright-Tests (ergänzen `ci.yml`)

- **Tippflächen (F35):** Elemente `button`, `[role="switch"]`, `summary`, `a[class]`,
  `label:has(input)` sind ≥ 44 × 44 px, in allen Dichten. Ausgenommen: Links im Fließtext und
  das `input` selbst, wenn sein Label misst.
- **Fokus (F34):** für jede Komponente ein Screenshot im `:focus-visible`-Zustand
  (Tab-Navigation), nur in Hof + Standard.
- **Eingabefelder (F54, F2):** rechnen ≥ 16 px — auch mit eingespieltem `html { font-size: 125% }`
  korrekt skaliert (Playwright kann die Standard-Schriftgröße des Browsers nicht setzen; 125 %
  entspricht 20 px).
- **`bottom-sheet.js` (F38):** Öffnen, Fokus im Sheet, Tab bleibt drin (inert), Toast-Popover
  bleibt bedienbar, Escape schließt nur das obere von zwei Sheets, Fokus kehrt zurück,
  Scroll-Sperre wird aufgehoben, Ereignis feuert mit `reason`.
- **Dialog (F39):** Scroll-Sperre per `:has()`; `closedby` nur, wenn der Browser es kann
  (Feature-Abfrage im Test).
- **Link-Button (F14):** behält beim Hover seine Farben.
- **Reduzierte Bewegung (F31, F58):** mit `reducedMotion: "reduce"` ist der Spinner nicht
  statisch und Inhalte erscheinen.
- **axe:** null Verstöße (WCAG 2.1 AA), je `data-theme` × `data-density`.

### Testmatrix *(Entscheidung Claude, s. 9.7)*

| Prüfung | Browser | Kombinationen | Breiten |
|---|---|---|---|
| Screenshot-Vergleich | Chromium | Hof + Standard · Hof + `kiosk` · `office` + `compact` | 390, 1280 |
| Fokus-Screenshots | Chromium | Hof + Standard | 390 |
| axe | Chromium, WebKit | alle 6 Theme × Dichte | 390, 1280 |
| Verhalten, Tippflächen, Eingaben, Kontrast | Chromium, WebKit | wie beim jeweiligen Test | 390 (+1280 bei Hülle/Tabelle) |

Firefox läuft nicht in der CI (WebKit deckt die Safari-Risiken ab, Chromium die übrigen).

---

## 9. Ergebnis der unabhängigen Prüfung (2026-12-12)

Ein Prüfer, der die Specs nicht geschrieben hat, hat beide gegeneinander und gegen die Quellen
geprüft und Kontraste nachgerechnet. Die Befunde sind oben eingearbeitet; hier die
Entscheidungen, die über einzelne Funde hinausgehen. Alle *(Entscheidung Claude)*, sofern nicht
anders vermerkt.

**9.1 Ein endgültiges Token-Verzeichnis.** Die Namen waren aus zwei Dokumenten zusammenzusuchen
und widersprachen sich (`--size-touch` gegen `--size-control-*`, `--text-lg`, Radien- und
Schattenskalen, Verbotsliste mit alten Rampen). Jetzt: Anhang A ist abschließend.
`primitives.css` enthält nur Farbrampen; was Komponenten nutzen dürfen, steht in `semantic.css`,
und das Prüfskript arbeitet mit dieser Positivliste statt einer Verbotsliste.

**9.2 Skeleton und Text-Stufen.** Mit `surface-muted` ≥ 1,3:1 gegen `bg` *und* allen Text-Tokens
≥ 4,5:1 auf `surface-muted` hätte der Stufen-Maßstab „17,4 → 10,5 → 5,3“ für `--color-text`
mehr als 21:1 verlangt — unerfüllbar. Lösung: eigenes `--color-skeleton`; der Maßstab ist
Orientierung, keine Prüfregel.

**9.3 Paketstruktur.** `exports` nannte ein nicht existierendes `./tokens.css`, `js/` und
`icons/` fehlten. Jetzt: Anhang C; die Pack-Prüfung vergleicht gegen genau diese Liste.

**9.4 Kontrast im Browser messen.** Eine OKLCH-/`color-mix`-Umrechnung mit Gamut-Mapping in
einem abhängigkeitsfreien Node-Skript wäre Spezialcode, den nur eine Person versteht
(Anti-Ziel der Haupt-Spec). Der Browser rechnet das ohnehin; Playwright ist schon
Entwicklungsabhängigkeit. Die Design-Sitzung bleibt frei, Werte in OKLCH zu schreiben.

**9.5 Klassen-API.** Konvention: Block `rh-<block>`, Teil `rh-<block>__<teil>`, Varianten nur
über `data-variant`, `data-tone`, `data-size`; Zustände nur über native Attribute bzw. ARIA
(`:disabled`, `aria-invalid`, `aria-busy`, `aria-current`, `aria-sort`, `[open]`). Verzeichnis:
Anhang B.

**9.6 `bottom-sheet.js`.** API, Ereignis, Verhalten bei Frameworks und gegenüber dem Toast
festgelegt (Abschnitt 5).

**9.7 Testmatrix verkleinert.** Wörtlich genommen hätten Haupt- und Korrektur-Spec rund 1000
Vergleichsbilder ergeben; jede Token-Änderung hätte Hunderte geänderte Bilder erzeugt — kein
lesbarer Diff für das Team. Jetzt: drei Kombinationen in Chromium (Abschnitt 8). WebKit unter
Linux ist kein iOS-Safari; es belegt Verhalten, nicht Pixel.

**9.8 Kleinere Korrekturen.** Ziegel-Farbton ~35 statt ~40; ΔE-Abstand braucht Helligkeit oder
Chroma (Abschnitt 2); Quellen-Angaben der Haupt-Spec präzisiert (Tabs, Checkbox, Switch,
Hofladen-`--red-700`); `--z-toast` gestrichen; `--motion-loop` ergänzt; SidePanel modal;
Toast-Technik; Ladezustand-Arbeitsteilung; Schrift-Budget in KiB; Preload nur ohne Bundler.

---

## Was dem Bauenden überlassen bleibt

- Konkretes Aussehen von Tabelle, Hülle, Segment-Umschalter, Auswahl-Karten innerhalb der Tokens.
- Interne Struktur von `bottom-sheet.js` (Richtwert < 150 Zeilen).
- Welche Lucide-Pfade genau für die 16 Icons.

Der Design-Sitzung überlassen: die OKLCH-Werte der Rampen innerhalb der Kontrastziele, die
Stufen je Rampe, Typografie-Werte, Messwerte der Fallback-Schrift, Subsetting und SOFT-Achse.

---

## Anhang A — Token-Verzeichnis (abschließend)

Datei `tokens/semantic.css`, sofern nicht anders angegeben. Komponenten dürfen nur diese Tokens
verwenden. Werte sind Sache der Design-Sitzung, außer wo hier fest angegeben.

**Farbe — Flächen und Text**

| Token | Rolle | Ziel |
|---|---|---|
| `--color-bg` | Seite | — |
| `--color-surface` | Karten, Felder | — |
| `--color-surface-muted` | zurückgenommene Flächen, gesperrte Felder; dunkler als `bg` | — |
| `--color-skeleton` | Skeleton-Platzhalter | ≥ 1,3:1 gegen `surface`, `bg` |
| `--color-overlay` | Scrim hinter Sheet und Dialog | — |
| `--color-border` | Trennlinien, Kartenränder | — |
| `--color-border-control` | Ränder von Bedienelementen | ≥ 3:1 auf `surface`, `bg`, `surface-muted` |
| `--color-text` · `--color-text-secondary` · `--color-text-muted` | Text in drei Stufen | ≥ 4,5:1 auf `surface`, `bg`, `surface-muted`, `brand-soft` |
| `--color-on-solid` | Text auf `-solid` und `-strong` als Fläche | ≥ 4,5:1 |
| `--color-focus` | Fokusring | ≥ 3:1 auf `surface`, `bg`, `surface-muted`, allen `-soft` |
| `--color-focus-inverse` | Fokusring auf dunklen Flächen | ≥ 3:1 auf `inverse-surface` |

**Farbe — Töne** (je `{ton}` ∈ `neutral`, `brand`, `success`, `warning`, `error`, `info`)

| Token | Rolle | Ziel |
|---|---|---|
| `--color-{ton}` | Rand, Icon, Grafik | ≥ 3:1 auf `surface`, `bg` |
| `--color-{ton}-soft` | Hinweis- und Pill-Fläche | — |
| `--color-{ton}-strong` | Text, Links (`brand`), Hover-Fläche | ≥ 4,5:1 auf `-soft`, `surface`, `bg`, `surface-muted` |
| `--color-{ton}-solid` | gefüllte Fläche | `on-solid` ≥ 4,5:1 darauf |

**Farbe — Invers**

| Token | Rolle | Ziel |
|---|---|---|
| `--color-inverse-surface` | App-Hülle Büro, Toast | — |
| `--color-inverse-text` · `--color-inverse-text-muted` | Text darauf | ≥ 4,5:1 |
| `--color-inverse-accent` | aktive Navigation (nur Markierung) | ≥ 3:1 |
| `--color-inverse-border` | Trennlinien darauf | — |

**Größen, Abstände, Layout**

| Token | Wert |
|---|---|
| `--size-control-sm` | 2.75rem; `kiosk` = `--size-control-md` (3.5rem) |
| `--size-control-md` | 3rem; `compact` 2.75rem; `kiosk` 3.5rem |
| `--size-control-lg` | `calc(var(--size-control-md) + 0.5rem)` |
| `--size-icon` | 1.25rem (Icons, Checkbox/Radio sichtbar) |
| `--space-1` … `--space-12` | 0.25rem … 3rem in 0.25rem-Schritten |
| `--width-content` · `--width-dialog` · `--width-sheet` · `--width-sidepanel` | 71.25rem · 30rem · 35rem · 28rem |
| `--z-sticky` · `--z-overlay` · `--z-sheet` | 20 · 40 · 50 |

**Schrift**

| Token | Wert / Rolle |
|---|---|
| `--text-caption` · `--text-small` · `--text-body` · `--text-lead` · `--text-heading-3` · `--text-heading-2` · `--text-heading-1` | Tabelle in Abschnitt 1 |
| `--font-family-base` · `--font-family-mono` | F4/F5 |
| `--font-weight-regular` · `--font-weight-medium` · `--font-weight-semibold` · `--font-weight-bold` | 400 · 500 · 600 · 700 |
| `--line-height-tight` · `--line-height-snug` · `--line-height-normal` | Zeilenhöhen |
| `--font-soft` | SOFT-Achse (Standard 50) |

**Form, Ebenen, Bewegung**

| Token | Rolle |
|---|---|
| `--radius-control` · `--radius-card` · `--radius-sheet` · `--radius-full` | Radien nach Rolle (≥ 4 px Abstand) |
| `--shadow-raised` · `--shadow-overlay` · `--shadow-modal` | drei Ebenen |
| `--motion-fast` · `--motion-base` · `--motion-slow` · `--motion-loop` | 120 · 200 · 280 ms · Schleife |
| `--ease-out` · `--ease-in` | Ein- und Ausgänge |

**Datei `tokens/primitives.css`:** nur Farbrampen `--brick-*`, `--loam-*`, `--stone-*` (kühle
Neutrale für `office`), `--olive-*`, `--ochre-*`, `--crimson-*`, `--slate-*` (Stufen 50 … 900 nach
Bedarf). Nicht für Komponenten.

**Selektoren:** Themes und Dichten als `html[data-theme="office"]` bzw. `html[data-density="…"]`;
jeder Dichte-Block deklariert `--size-control-lg` neu.

**Entfallen:** `--size-touch`, `--size-input`, `--text-lg`, `--text-meta`, `--text-subhead`,
`--text-heading`, `--text-display*`, alle `--font-size-*`, `--font-family-sans/display/numeric`,
`--radius-sm/md/lg/xl/2xl`, `--radius-form`, `--shadow-card`, `--shadow-sheet`, `--ring-*`,
`--color-border-strong`, `--color-overlay-soft`, `--color-brand-on`, `--color-on-brand`,
`--color-text-on-brand`, `--color-surface-warm`, `--color-text-warm`, `--color-online`,
`--color-status-*`, `--color-sidebar-*`, `--size-avatar-*`, `--space-13`, `--spacing-form-*`,
`--radius-banner`, `--shadow-banner`, `--space-banner-inset`, `--motion-duration-quick`,
`--motion-ease-out`, `--z-toast`, alle alten Rampen (`--neutral-*`, `--green-*`, `--red-*`,
`--amber-*`, `--blue-*`, `--rose-*`, `--cyan-*`).

## Anhang B — Komponenten-Verzeichnis (abschließend)

Je Komponente `components/<datei>.css` + `components/<datei>.md`.

| Datei | Block | Teile | Varianten / Zustände | Element |
|---|---|---|---|---|
| `button` | `rh-button` | — | `data-variant` primary·secondary·ghost; `data-tone` brand·neutral·danger; `data-size` sm·md·lg; `:disabled`, `aria-busy` | `<button>`, `<a>` |
| `field` | `rh-field` | `__label`, `__hint`, `__error`; Eingabe `rh-input` | `aria-invalid` auf der Eingabe | `<div>` um `<label>` + `<input>`/`<textarea>` |
| `select` | `rh-select` | — | `aria-invalid`, `:disabled` | `<div class="rh-select">` um natives `<select>` |
| `choice` | `rh-choice` | `__label`, `__hint` | `data-variant="card"`; `:checked`, `:disabled` | `<label>` mit Radio/Checkbox |
| `switch` | `rh-switch` | — | `:checked`, `:disabled` | `<label>` mit `<input type="checkbox" role="switch">` |
| `card` | `rh-card` | `__title` | als `<a>` klickbar | `<article>`, `<section>`, `<a>` |
| `pill` | `rh-pill` | — | `data-tone` (sechs Töne) | `<span>` |
| `banner` | `rh-banner` | `__title` | `data-tone` error·warning·info·success | `<div role="status">` bzw. `role="alert"` |
| `empty-state` | `rh-empty-state` | `__title`, `__action` | — | `<div>` |
| `toast` | `rh-toast` | `__action`, `__close` | `data-tone` neutral·success·info·warning | `<div popover="manual">` mit `role="status"` darin |
| `dialog` | `rh-dialog` | `__header`, `__title`, `__body`, `__footer`, `__close` | `data-variant="side"` (SidePanel); `[open]` | `<dialog>` |
| `bottom-sheet` | `rh-sheet` | `__scrim`, `__panel`, `__header`, `__title`, `__body`, `__footer`, `__close` | `data-dismiss="explicit"`; `[hidden]`; `data-closing` (setzt das Modul während der Ausgangsanimation) | `<div class="rh-sheet">` mit Scrim und Panel als Geschwistern |
| `tabs` | `rh-tabs` | — | `aria-current="page"` | `<nav>` mit Links |
| `segmented` | `rh-segmented` | — | `:checked` | `<fieldset>` mit Radios |
| `table` | `rh-table` | — | `aria-sort` am `<th>`; Zellen `data-type="number"` bzw. `"amount"` | `<div>` um `<table>` |
| `shell` | `rh-shell` | `__header`, `__nav`, `__main` | `data-variant` topbar·sidebar; `aria-current` | `<div>` mit `<header>`, `<nav>`, `<main>` |
| `details` | `rh-details` | — | `[open]` | `<details>` |
| `spinner` | `rh-spinner` | — | — | `<span role="status">` mit Text |
| `skeleton` | `rh-skeleton` | — | — | `<span aria-hidden="true">` |

Hilfsklasse in `base.css` (keine Komponente, keine `.md`): `rh-visually-hidden`.
Icons: `icons/*.svg`, dokumentiert in `AGENTS.md`.

## Anhang C — Paketstruktur

```
index.css            @import fonts/fonts.css → tokens/primitives.css → tokens/semantic.css → base.css → components/*.css
base.css
tokens/primitives.css · tokens/semantic.css
fonts/fonts.css · fonts/*.woff2
components/*.css · components/*.md
icons/*.svg
js/bottom-sheet.js
AGENTS.md · README.md · LICENSE · CHANGELOG.md
```

`package.json`:

- `files`: `index.css`, `base.css`, `tokens/`, `fonts/`, `components/`, `icons/`, `js/`, `AGENTS.md`
  (README, LICENSE und `package.json` packt pnpm ohnehin).
- `exports`: `"."` → `./index.css` · `"./base.css"` · `"./tokens/*"` · `"./fonts/*"` ·
  `"./components/*"` · `"./icons/*"` · `"./bottom-sheet.js"` → `./js/bottom-sheet.js` ·
  `"./AGENTS.md"`.

Die Pack-Prüfung in der CI vergleicht `pnpm pack --dry-run` gegen genau diese Liste: nichts fehlt,
nichts aus `tests/`, `patterns/`, `scripts/`, `docs/` ist dabei. Die Pattern-Library
(`patterns/index.html`) lädt `../index.css`, `../js/bottom-sheet.js` und eigenes Inline-JS
(Theme-/Dichte-Umschalter, Kontrastanzeige).
