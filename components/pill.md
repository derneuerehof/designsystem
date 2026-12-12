# Pill

Zeigt den Zustand eines Eintrags in einem Wort.

```html
<span class="rh-pill" data-tone="success">Bezahlt</span>
<span class="rh-pill" data-tone="warning">Offen</span>
<span class="rh-pill">Entwurf</span>
```

## Varianten

`data-tone`: `neutral` (Standard) · `brand` · `success` · `warning` · `error` · `info`.
Die App ordnet ihren fachlichen Status einem Ton zu („bezahlt“ → `success`, „storniert“ → `error`).

## Barrierefreiheit

- Der Text trägt die Bedeutung; die Farbe unterstützt nur.
- Mindestens 14 px; nur unter `data-density="compact"` 13 px.

## Tu / Lass

- **Tu:** Töne für Zustände („offen“, „bezahlt“).
- **Lass:** Töne für Kategorien (Priorität, Quartier) — dafür `neutral` plus Text oder Zahl.
- **Lass:** eigene Statusfarben in der App; sie laufen auseinander.
