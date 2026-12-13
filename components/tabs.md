# Tabs

Navigation zwischen Seiten eines Bereichs, als Reihe von Links.

```html
<nav class="rh-tabs" aria-label="Bereiche">
  <a href="/kalender" aria-current="page">Kalender</a>
  <a href="/wuensche">Meine Wünsche</a>
  <a href="/regeln">Regeln</a>
</nav>
```

## Zustände

- aktuelle Seite: `aria-current="page"` am Link (setzt die App beim Rendern).

## Barrierefreiheit

- Links, keine `role="tab"`: jeder Eintrag ist eine eigene Seite mit eigener Adresse.
- `aria-label` am `<nav>`, wenn es mehrere Navigationen auf der Seite gibt.
- Zu wenig Platz: die Reihe bricht um, jeder Eintrag bleibt sichtbar. Es scrollt nichts.
- Im Windows-Kontrastmodus trägt der aktive Eintrag einen Strich in `Highlight`.

## Tu / Lass

- **Tu:** höchstens 3 kurze Einträge.
- **Tu:** für Auswahl innerhalb einer Seite den Segment-Umschalter (`segmented.md`) nehmen.
- **Lass:** Tabs, die per JavaScript nur Inhalte ein- und ausblenden.
- **Lass:** Tabs auf eine Karte oder andere Fläche setzen — sie stehen auf der Seite (`--color-bg`),
  gegen die der Unterstrich gemessen ist.
