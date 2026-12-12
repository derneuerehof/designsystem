# Switch

Ein Schalter für eine Einstellung, die sofort wirkt.

```html
<label class="rh-switch">
  <input type="checkbox" role="switch" checked />
  <span>Erinnerungen per Mail</span>
</label>
```

## Zustände

- an/aus: `checked`.
- gesperrt: `disabled`, Grund daneben (`aria-describedby`).

## Barrierefreiheit

- `role="switch"` auf der Checkbox: Screenreader sagen „Schalter, ein/aus“.
- Die Beschriftung steht im Label und beschreibt die Einstellung, nicht den Zustand
  („Erinnerungen per Mail“, nicht „An“).
- Leertaste schaltet; das ganze Label ist Tippfläche.

## Tu / Lass

- **Tu:** sofort speichern, wenn umgeschaltet wird — und das kurz bestätigen (Toast).
- **Lass:** Switch in Formularen, die erst mit „Speichern“ wirken: dort `rh-choice` mit Checkbox.
