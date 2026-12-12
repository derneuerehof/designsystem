# Segment-Umschalter

Wählt innerhalb einer Seite eine Ansicht oder einen Filter.

```html
<fieldset class="rh-segmented">
  <legend class="rh-visually-hidden">Ansicht</legend>
  <label><input type="radio" name="ansicht" value="uebersicht" checked />Übersicht</label>
  <label><input type="radio" name="ansicht" value="wohnung" />Wohnung</label>
</fieldset>
```

## Zustände

- gewählt: `checked` am Radio; gesperrt: `disabled`.

## Barrierefreiheit

- Native Radios: Pfeiltasten wechseln, Tab springt in die Gruppe und wieder heraus.
- Immer ein `<legend>` — sichtbar oder mit `rh-visually-hidden`.

## Tu / Lass

- **Tu:** 2–4 kurze Optionen, die sofort wirken (Ansicht umschalten, Filter).
- **Lass:** als Seitennavigation verwenden — dafür Tabs mit Links (`tabs.md`).
- **Lass:** Filter-Chips oder eigene Umschalter daneben.
