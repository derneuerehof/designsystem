# Karte

Fasst Zusammengehöriges auf einer Fläche zusammen; als Link ist die ganze Karte klickbar.

```html
<article class="rh-card">
  <h3 class="rh-card__title">Hofgebäude</h3>
  <p>6 Betten · Erdgeschoss</p>
</article>

<a class="rh-card" href="/quartiere/ferienwohnung">
  <h3 class="rh-card__title">Ferienwohnung</h3>
  <p>4 Betten · Obergeschoss</p>
</a>
```

## Varianten

- `<article>`/`<section>`: statische Karte.
- `<a class="rh-card">`: klickbar, mit Pfeil rechts und Fokusring.

## Barrierefreiheit

- Klickbare Karten sind Links — nie ein `<div>` mit Klick-Handler.
- Eine Karte, ein Ziel: keine weiteren Links oder Knöpfe in einer klickbaren Karte.
- Überschriften-Ebene passend zur Seite wählen (`h2`/`h3`), die Klasse macht die Größe.

## Tu / Lass

- **Tu:** Karten für Listen gleichartiger Dinge (Quartiere, Wünsche).
- **Lass:** Karten in Karten; Karten als reine Dekoration um jeden Abschnitt.
- **Lass:** `container-type` direkt auf der Karte — Container Queries auf einen inneren Wrapper.
