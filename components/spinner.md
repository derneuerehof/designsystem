# Spinner

Zeigt, dass etwas lädt, mit sichtbarem Text.

```html
<span class="rh-spinner" role="status">Wird geladen …</span>
```

## Varianten

Keine. Im Button nicht den Spinner einsetzen, sondern `aria-busy="true"` am Button (`button.md`).

## Barrierefreiheit

- `role="status"`: Screenreader lesen „Wird geladen …“ vor.
- Bei reduzierter Bewegung pulsiert der Ring langsam statt sich zu drehen; der Text bleibt.

## Tu / Lass

- **Tu:** den Standardtext „Wird geladen …“ oder ein genaueres Verb („Wünsche werden geladen …“).
- **Tu:** bei Seiten mit bekannter Struktur lieber Skeletons (`skeleton.md`).
- **Lass:** Spinner ohne Text, mehrere Spinner gleichzeitig.
