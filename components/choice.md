# Auswahl

Checkboxen und Radios — inline oder als Karte, bei der die ganze Fläche klickbar ist.

```html
<fieldset>
  <legend>Priorität</legend>
  <label class="rh-choice" data-variant="card">
    <input type="radio" name="prio" value="1" checked />
    <span class="rh-choice__label">Erste Wahl</span>
    <span class="rh-choice__hint">Wird zuerst berücksichtigt.</span>
  </label>
  <label class="rh-choice" data-variant="card">
    <input type="radio" name="prio" value="2" />
    <span class="rh-choice__label">Zweite Wahl</span>
  </label>
</fieldset>

<label class="rh-choice">
  <input type="checkbox" />
  <span class="rh-choice__label">Mit Hund</span>
</label>
```

## Varianten

- ohne `data-variant`: inline, eine Zeile je Option.
- `data-variant="card"`: Karte mit Rand; ausgewählt = Markenfläche plus Markenrand.

## Barrierefreiheit

- Natives `<input type="radio|checkbox">`: Pfeiltasten in der Gruppe, Leertaste, Vorlesen — vom Browser.
- Gruppen immer in `<fieldset>` mit `<legend>`.
- Das Kästchen ist sichtbar klein, die Tippfläche ist das ganze Label (≥ 44 px hoch).

## Tu / Lass

- **Tu:** Radios für „genau eins“, Checkboxen für „beliebig viele“.
- **Tu:** Kategorien wie Priorität neutral darstellen (Text, Zahl) — keine Zustandsfarben.
- **Lass:** klickbare `<div>`s mit eigener Tastaturlogik.
