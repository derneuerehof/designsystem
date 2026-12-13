# Entscheidungen: Hof-Palette und Typografie

Stand 2026-12-12. Kommt mit dem PR `design/hof-palette`: `tokens/primitives.css`,
`tokens/semantic.css`, `fonts/` und in `base.css` die Abschnitte Typografie, Fokus, Links, Auswahl.
Namen nach Anhang A der Korrektur-Spec; dieser PR tauscht nur Werte. Das Design-Lab (Vergleichsseite
`lab.html`, Generator und Prüfskript) liegt außerhalb des Repos bei der Design-Sitzung.

## 1. Palette „Lehm“

**Gewählt aus drei Varianten** (Lehm, Kalk, Leinen; Vergleich in `lab.html`). Der Auftraggeber
hat die Wahl an Claude übergeben, mit dem Auftrag: passend zu einem Ferienhof in der Uckermark,
abgeglichen mit den Websites.

Begründung:

- **re-hof.de** steht auf einem warmen Sandgrund (`#e8ddcf`, OKLCH-Farbton 72) mit
  orange-rotem Ziegel als Markenfarbe (`#e64100`, Farbton 36). Die Fotos zeigen Backstein,
  Wiese und alte Eichen. Lehm übernimmt den Farbton des Sandgrunds für alle Neutralen (72) und
  lässt die Seite etwas dunkler als die Karten, wie auf der Website. Unser Ziegel `#b84020` hat
  denselben Farbton wie das Orange der Website, ist aber dunkler, damit Text darauf lesbar bleibt.
- **Kalk** war ruhiger, wirkte aber wie ein beliebiges helles SaaS, genau das, was die
  Review kritisiert hat (Urteil „generisch ohne Logo“). **Leinen** zog die Neutralen zum Ziegel
  (Farbton 52), was zum Sandgrund der Website nicht passt.
- **Die Website rehof-rutenberg-ferienhaus-brandenburg.de** war am 2026-12-12 weder direkt noch
  über einen Abruf-Agenten erreichbar (Timeout). Sie ist in die Wahl nicht eingeflossen.

Was Lehm ausmacht:

| Rolle | Wert | Warum |
|---|---|---|
| Neutrale `loam` | Farbton 72, Chroma 0,012 | Sand wie re-hof.de. Die Website hat Chroma 0,023; die Spec begrenzt auf 0,005–0,012, das bleibt so |
| Seite / Karte / zurückgenommen | `loam-100` / `loam-50` / `loam-200` | Karten heben sich ohne harte Schatten ab |
| Skeleton | eigenes `--color-skeleton` = `loam-300` | 1,54 bzw. 1,33:1. Kann sichtbar sein, ohne leisen Text zu verdrängen |
| Text | 15,8 → 10,0 → 6,0 auf der Karte | gleichmäßige Stufen, leise Stufe trägt auch auf `surface-muted` (4,72:1) |
| Marke | `brick-600` = `#b84020` | Anker unverändert |
| Fehler | `crimson-700` (Weinrot), eine Stufe dunkler als die Marke | Bei gleicher Helligkeit ginge ΔE ≥ 0,08 nur mit Pink; so ΔE 0,105 und ein ernster Ton |
| Erfolg / Warnung / Info | Oliv 125 / Ocker 72 / Schiefer 245 | Wiese, Lehmputz, Schiefer; gedämpft |
| Fokusring | `brick-800` (dunkles Ziegel), invers `brick-300` | gehört zur Marke, ist aber dunkler als jeder Button; ≥ 8,2:1 auf allen Flächen |
| Büro (`office`) | eigene Rampe `stone`: Helligkeiten von `loam`, Chroma 0,004 | kühler und ruhiger, ohne kalt zu werden; Ziegel bleibt Marke |
| Büro „ausgewählt“ | `brick-200` | 1,29:1 gegen die Karte, klar anders als Hover |
| App-Hülle, Toast | `loam-900` / `stone-900` (Anthrazit) | aktive Navigation in hellem Ziegel `brick-400`, 6,7:1 |

Stufen-Logik in allen Rampen: Hinweisfläche 100, Grundton und Füllung 600, Text 700. Gleiche
Stufe ≈ gleiche Helligkeit, darum erfüllt jeder Ton dieselben Ziele. Abweichungen: Fehler (s. o.)
und bei `loam`/`stone` die Stufen 100, 300, 700 (Seite, Skeleton, leiser Text).

## 2. Schrift

- **Fraunces selbst gebaut statt die Google-Datei übernommen.** Die Datei, die der Wunschzettel
  über `next/font` bekommt, enthält kein `ss01` (Google entfernt es). Die Quelle ist der
  OFL-Original-Font aus github.com/google/fonts. Er wurde einmalig heruntergeladen, zur Laufzeit
  gibt es keinen Google-Request. Gekürzt auf Latin (ä ö ü ß „ “ – … €).
- **Achsen:** `opsz` 9–144 (folgt der Schriftgröße, `font-optical-sizing: auto`), `wght` 400–700
  (mehr braucht das System nicht), `SOFT` 0–100 als Achse. **WONK fest auf 0**, die
  Alternativformen steuert `ss01`.
- **Größe:** Normalschnitt 111,8 KiB (Budget 120 KiB). Die Kursive liegt in einer eigenen Datei
  (136 KiB) und lädt nur, wenn kursiver Text auf der Seite steht.
- **SOFT 50 überall**, auch im Fließtext (`--font-soft: 50`). Die Achse bleibt in der Datei, damit
  z. B. eine Wortmarke lokal `--font-soft: 100` setzen kann; einbacken wäre erst bei
  Budgetnot nötig.
- **Fallback:** Georgia, vermessen im Design-Lab (deutscher Beispieltext,
  opsz 16 · wght 400 · SOFT 50): `size-adjust 105,21 %`, `ascent-override 92,96 %`,
  `descent-override 24,24 %`, `line-gap-override 0 %`.
- **Fraunces hat keine Tabellenziffern** (kein `tnum`). `font-variant-numeric: tabular-nums`
  (F52, Tabellenziffern) wirkt deshalb nicht. **Umgesetzt in `rh-table`:** Beträge und Summen
  (`data-type="amount"`) in `--font-family-mono`, übrige Zahlen (`data-type="number"`) rechtsbündig
  in Fraunces.

## 3. Browser ab iOS 17

Geprüft mit caniuse-lite 1.0.30001809, sonst nach MDN-Kompatibilitätsdaten:

- `oklch()` 15.4 · `color-mix()` 16.2 · `:focus-visible` 15.4 · `:where()` 14 · `hyphens` ohne
  Präfix 17.0 (zusätzlich mit `-webkit-`) · `size-adjust` in `@font-face` 17.0.
- **Nur Verbesserung** (fehlt auf iOS 17 oder teils, schadet nicht): `ascent-/descent-override`,
  `text-wrap: balance` (17.5), `text-wrap: pretty` (26), `text-size-adjust` ohne Präfix.

## 4. Prüfung im Lab

Das Lab-Prüfskript prüft `tokens/` gegen alle Ziele aus Abschnitt 8 und Anhang A:
93 Paare Hof, 94 Paare Büro, dazu Anhang-A-Vollständigkeit, nur Farbrampen in
`primitives.css`, Gamut, Schriftskala in rem mit 16 px, `font-optical-sizing`, kein festes
`opsz`, Fallback-Schrift, kein Google-Request, Schriftbudget, Browser-Grenze. Ergebnis: alles
bestanden. Gegenprobe mit absichtlich kaputten Tokens: 33 Fehler, Exit-Code 1.

Das ersetzt nicht die Playwright-Kontrastprüfung im Repo (Abschnitt 8); es ist das Werkzeug der
Design-Sitzung, um Werte vor dem PR zu prüfen.

## Offen

- Die Rutenberg-Website nachträglich ansehen, sobald sie erreichbar ist.
- Wenn die Gemeinschaft mehr Wärme will: `loam`-Chroma über 0,012 hinaus heben (re-hof.de hat
  0,023). Das ändert die Spec-Grenze und braucht eine Entscheidung.

## Nachtrag 2026-12-13: Schrift in der Dichte kiosk

Critique-Befund F20 (Kiosk vergrößert nur die Höhen). Er fiel in zwei unabhängigen Läufen auf.
Der Auftraggeber hat entschieden, dass die Schrift an der Kasse größer wird:

- Die Rollen wachsen um eine Stufe (Faktor ≈ 1,125), die Abstände zwischen ihnen bleiben erhalten:
  - small 16 px
  - body 18 px, damit auch Eingabefelder
  - lead 20 px
  - h3 22 px, h2 28 px, h1 38 px
- `--size-control-sm` = `md` (56 px). Wie in compact sind sm und md gleich.
- Grund: An der Kasse liest man im Stehen auf Armlänge. 56-px-Knöpfe mit 14-px-Beschriftung
  passen nicht zusammen.
- Unverändert: compact und standard. `--text-caption` gibt es weiter nur in compact.

## Nachtrag 2026-12-13: Schiefer statt Himmelblau

Critique-Befund F31 (Info-Ton wirkt wie Standard-Hellblau). Die Rampe `slate` behält Farbton 245 und
die Stufen ab 400. Nur die hellen Flächen-Stufen 50–300 bekommen 60 % ihres bisherigen Chromas:

| Stufe | vorher | jetzt |
|---|---|---|
| 100 (info-soft) | #e0effc | #e5eef6 |
| 200 | #cee3f5 | #d6e1ec |
| 300 | #bad3e9 | #c3d1de |

Text auf den Flächen (slate-700) behält seinen Kontrast. Die Info-Fläche bleibt vom warmen
Neutral-Grau unterscheidbar, wirkt aber wie Schiefer vom Dach, nicht wie ein Systemhinweis.
