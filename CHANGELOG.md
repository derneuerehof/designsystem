# Changelog

Alle sichtbaren Änderungen stehen hier, nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/).
Versionen folgen [SemVer](https://semver.org/lang/de/); solange `0.x`, darf eine Minor-Version brechen.

## Unreleased

### Neu

- Wortmarke `rh-wordmark` (`__hof` „Neuer Re:hof“, `__app` App-Name, `data-size="lg"` für die
  Anmeldeseite); in der App-Hülle als erstes Kind im Kopf.

### Behoben

- Große Schrift: Tabs, Segment-Umschalter und Seitennavigation überlappen nicht mehr, sondern
  scrollen mit Rand-Schatten; Switch, Banner, Button und Kopfzeile schieben bei 200 % die Seite
  nicht mehr auf.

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
