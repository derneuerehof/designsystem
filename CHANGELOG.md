# Changelog

Alle sichtbaren Änderungen stehen hier, nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).
Versionen folgen [SemVer](https://semver.org/lang/de/); solange `0.x`, darf eine Minor-Version brechen.

## Unreleased

## [0.5.0] – 2026-12-15

Neuer Button-Ton `error` für Knöpfe, die etwas löschen; `danger` wirkt weiter gleich. Der Toast
blendet eine Aktion mit `hidden` jetzt wirklich aus. Die Pattern-Library beginnt mit den
Hof-Farben und zeigt ein Schriftmuster mit Werten. Keine Token oder Klassen umbenannt oder
entfernt. Apps können `danger` nach und nach durch `error` ersetzen und sollten ihr „Rückgängig“
im Toast ansehen.

### Neu

- Button: `data-tone="error"` für destruktive Aktionen, derselbe Name wie bei Banner und Pill.
  `danger` bleibt als Alias und wirkt gleich; Doku, AGENTS.md und Beispiele schreiben `error`.
- `pnpm check` meldet unter `[ton]` Töne in Doku und Pattern-Seiten, die die Komponente nicht
  gestaltet (etwa `danger` an einer Pill).

### Geändert

- Pattern-Library, Farben: Am Anfang stehen die fünf Hof-Farben (Ziegel, Lehm, Oliv, Ocker,
  Schiefer) mit Rolle, Fläche und weichem Streifen; sie schalten mit Büro und Kasse um. Die
  Kontrastprüfung aller Tokens ist dahinter eingeklappt und zeigt Werte mit Dezimalkomma.
- Pattern-Library, Schrift: Schriftmuster je Rolle mit Token, rem, px, Zeilenhöhe und Gewicht,
  live gemessen (an der Kasse also mit deren Stufen), dazu ein Satz zu Fraunces.

### Behoben

- Toast: Eine Aktion mit `hidden` (etwa „Rückgängig“ nach dem Zurücknehmen) blieb sichtbar, weil
  die Komponente `display` setzt. toast.md zeigt den Ablauf nach „Rückgängig“.
- Pattern-Library: „Rückgängig“ im Toast bestätigt („Wiederhergestellt.“, im Sheet „Entwurf verworfen.“) und gibt den Fokus an
  den Auslöser zurück. Am Handy klebt „Inhalt“ oben, ein Eintrag springt hin und schließt das
  Verzeichnis. Das Sheet-Snippet zeigt den Paketpfad `@derneuerehof/designsystem/bottom-sheet.js`.
  Die brand-Pill zeigt einen Zustand („Neu“) statt einer Kategorie.

## [0.4.1] – 2026-12-14

Nur die Pattern-Library: neue Beispielseite fürs Büro als Entwurf zur Diskussion. Paket, Token und
Klassen unverändert, Apps müssen nichts tun.

### Hinzugefügt

- Pattern-Library: Beispielseite „Büro-Übersicht“ (`patterns/buero.html`) als Entwurf zur
  Diskussion. Kacheln unterschiedlicher Größe aus `rh-card` in einem Raster mit einer, zwei
  oder vier Spalten. Das Raster ist noch nicht im Paket.

## [0.4.0] – 2026-12-13

Toast bei großer Schrift repariert, Info-Ton als Schiefer, Pattern-Library fertig zum Nachschlagen,
Bottom-Sheet und schmale Büro-Seitenleiste nachgeschärft. Keine Token oder Klassen umbenannt. Apps
sollten Toast, Info-Hinweise, Bottom-Sheet und Büro-Navigation auf dem Handy ansehen. Im Repo prüfen jetzt Barrierefreiheits-Abbilder, eine Liste der öffentlichen Klassen und
Token (`api.txt`) und die Browser-Unterstützung jede Änderung mit.

### Geändert

- Info-Ton (Schiefer): die hellen Stufen `--slate-100` bis `--slate-300` haben weniger Chroma. Hinweisflächen, Info-Pill und Info-Banner wirken grau-blau wie Schiefer statt himmelblau. Kontraste unverändert bestanden.
- Bottom-Sheet: Das Schließen-Kreuz hat dieselbe Form wie im Dialog (ohne Fläche, Ecken wie
  Bedienelemente, Hover in `--color-neutral-soft`). Der Inhalt setzt Abstände selbst
  (`gap: var(--space-4)`), Feld und Knopf kleben nicht mehr aneinander.
- Büro-Seitenleiste: Unter 64rem, wo die Navigation eine Zeile ist, ist die aktive Seite nur
  unterstrichen wie bei Tabs, ohne Fläche. Seitenstrich und Fläche gibt es erst, wenn die Leiste
  links steht.
- Pattern-Library: Einstieg in drei Sätzen, Klassenname und Link zur Doku je Komponente, Code
  eingeklappt und nur bei Überlauf per Tab erreichbar, Fußzeile mit README, AGENTS.md und
  Änderungen, Schrift wird vorgeladen, Vorführrahmen mit weniger Polster bei großer Schrift.

### Behoben

- Vergleichsseite der Pattern-Library: Die Tabelle in der Kassen-Ansicht ist per Tastatur scrollbar.
- Toast bei großer Schrift: Ab 150 % fiel der Meldungstext auf 0 px Breite (ein Buchstabe je
  Zeile), bei 200 % lag Schließen außerhalb des Fensters. Jetzt rückt bei Platzmangel zuerst
  „Rückgängig“ in die nächste Zeile, Schließen bleibt oben rechts, das Icon bleibt beim Text.
- Pattern-Library: Ein aufgeklappter Code-Block machte die Seite am Handy breiter, statt selbst zu
  scrollen.

## [0.3.0] – 2026-12-13

Wortmarke, größere Schrift an der Kasse, Tabs mit Unterstrich, Windows-Kontrastmodus und große
Schrift. Keine Token oder Klassen umbenannt. Apps sollten Kasse, Tabs und Formulare nach dem
Anheben des Tags ansehen.

### Neu

- Wortmarke `rh-wordmark` (`__hof` „Neuer Re:hof“, `__app` App-Name, `data-size="lg"` für die
  Anmeldeseite); in der App-Hülle als erstes Kind im Kopf.

### Geändert

- Dichte `kiosk` (Hofladen-Kasse) vergrößert jetzt auch die Schrift um eine Stufe: kleinste Schrift 16 px, Fließtext und Eingabefelder 18 px, Überschriften entsprechend. `--size-control-sm` ist dort so groß wie `md` (56 px), damit Checkbox, Switch, Details und Schließen-Knöpfe nicht kleiner bleiben als die Buttons.
- Tabs mit Unterstrich statt Pille: aktiv 3 px in Markenfarbe, Hover 2 px, darunter eine Linie.
  So sind Navigation (Tabs) und Auswahl (Segment-Umschalter) unterscheidbar. Tabs stehen auf der
  Seite (`--color-bg`), nicht auf einer Karte.
- Label, Hinweis und Fehler am Feld im Hof in Lesegröße (`--text-body`); im Büro weiter `--text-small`.
- Toast mit „Rückgängig“ bleibt 10 s statt 6 s (auf Touch gibt es kein Pausieren).
- Gefüllter Danger-Button nur im Bestätigungsdialog (Regel in AGENTS.md und button.md).
- Pattern-Library als Werkzeug: Inhaltsverzeichnis (am Desktop mitlaufend, am Handy
  eingeklappt), Anker an jeder Überschrift, Theme-Wechsel ohne Neuladen, Kontrast je Token gegen
  seinen Partner, Snippets für Dialog, Bottom-Sheet und Toast samt JavaScript und ohne
  Library-Verdrahtung, Vergleichsfeld der Dichten, Vorführrahmen ohne eigene Fläche.

### Behoben

- Große Schrift: Tabs brechen um und der Segment-Umschalter stellt die Optionen untereinander
  (unter 18rem Breite des Elternelements), statt Einträge wegzuscrollen. Die Büro-Seitennavigation
  scrollt mit Rand-Schatten. Höchstens 3 kurze Einträge je Tabs und Umschalter. Switch, Banner, Button und Kopfzeile schieben bei 200 % die Seite
  nicht mehr auf.
- Windows-Kontrastmodus (`forced-colors`): Der Switch zeigt an und aus, Icons in Banner, Feld,
  Karte, Details, Select, Toast und Tabellenkopf bleiben sichtbar, die Pille behält einen Rand,
  aktiver Tab und gewähltes Segment sind in `Highlight` markiert. Gesperrte Felder, Selects und
  Auswahlen stehen in `GrayText`. In der Büro-Seitenleiste trägt nur die aktive Seite den Strich.
- Bottom-Sheet: Nach dem Einblenden war das Panel Bezugsrahmen für `position: fixed` — ein
  Toast oder Popover aus dem Sheet saß mitten auf dem Panel.
- Tabellenkopf in compact nicht mehr 13 px, sondern 14 px wie die Zellen.
- Ladezustand: Das Snippet in button.md fängt Enter und Leertaste ab, solange `aria-busy` gesetzt ist.

## [0.2.0] – 2026-12-12

Endgültige Werte: Hof-Palette „Lehm“ und Typografie ersetzen die vorläufigen Werte aus v0.1.0.
Token-Namen unverändert — Apps müssen nichts umbenennen, nur Tag anheben und die Oberfläche ansehen.

### Geändert

- Endgültige Hof-Palette und Typografie: Palette „Lehm“ (Neutrale im Sandton von re-hof.de, Ziegel `#b84020` als Marke, Fehler in Weinrot, Fokusring in dunklem Ziegel, eigene Rampe `stone` für das Büro), eigenes `--color-skeleton`. Fraunces neu gebaut aus der OFL-Quelle mit `ss01` (Achsen opsz · wght 400–700 · SOFT, 111,8 KiB), dazu Kursive als eigene Datei und eine vermessene Georgia-Fallback-Schrift. In `base.css` ersetzt: Typografie, Fokus, Links, Auswahl. Begründungen in `docs/design/ENTSCHEIDUNGEN.md`.

## [0.1.0] – 2026-12-12

Erste Fassung. Token-Namen verbindlich, Farb- und Schriftwerte vorläufig (aus dem Wunschzettel).

### Hinzugefügt

- Paketgerüst und Prüfskript (`pnpm check`).
- Vorläufige Tokens (Namen endgültig, Werte aus dem Wunschzettel), Fraunces selbst gehostet, `base.css`, 16 Icons.
- Button (`rh-button`).
- Formular: Feld (`rh-field`, `rh-input`), Select (`rh-select`), Auswahl (`rh-choice`), Switch (`rh-switch`).
- Inhalt: Karte (`rh-card`), Pill (`rh-pill`), Banner (`rh-banner`), Leerzustand (`rh-empty-state`), Details (`rh-details`).
- Rückmeldung: Spinner (`rh-spinner`), Skeleton (`rh-skeleton`), Toast (`rh-toast`).
- Dialog und SidePanel (`rh-dialog`, `data-variant="side"`).
- Bottom-Sheet (`rh-sheet`) mit `bottom-sheet.js` (`openSheet`, `closeSheet`, Ereignis `rh-sheet-close`).
- Navigation: Tabs (`rh-tabs`), Segment-Umschalter (`rh-segmented`), App-Hülle (`rh-shell`).
- Tabelle (`rh-table`) mit klebendem Kopf, Sortierkopf, Zahlen- und Betragsspalten.
- `AGENTS.md` mit Regeln, Glossar, Overlay-Tabelle und Komponententabelle; README mit Einbindung und Browser-Grenzen.
- Vergleichsbilder und axe-Prüfung für geöffnete Overlays (Dialog, SidePanel, Sheet, Toast).
- CI (Prüfskript, Unit-Tests, Paketliste, Playwright im Container), Release-Workflow mit Archiv und Pattern-Library, Dependabot.
