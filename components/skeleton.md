# Skeleton

Platzhalter in der Form des kommenden Inhalts, solange Daten laden.

```html
<span class="rh-skeleton" aria-hidden="true" style="block-size: 2rem; inline-size: 60%"></span>
<span class="rh-skeleton" aria-hidden="true"></span>
```

## Varianten

Keine; Breite und Höhe setzt die App (Standard: volle Breite, eine Zeile hoch).

## Barrierefreiheit

- `aria-hidden="true"` am Skeleton; den Ladezustand meldet ein `role="status"` daneben
  (z. B. ein visuell verstecktes „Wird geladen …“ mit `rh-visually-hidden`).
- Der Puls ist reine Deckkraft und bleibt auch bei reduzierter Bewegung.

## Tu / Lass

- **Tu:** die grobe Form nachbilden (Titelzeile, zwei Textzeilen).
- **Lass:** Skeletons für Inhalte, die schneller als ~300 ms da sind — das flackert nur.
