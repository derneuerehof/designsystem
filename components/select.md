# Select

Auswahl aus einer Liste mit dem nativen `<select>` des Browsers.

```html
<div class="rh-field">
  <label class="rh-field__label" for="quartier">Quartier</label>
  <div class="rh-select">
    <select id="quartier">
      <option>Hofgebäude</option>
      <option>Ferienwohnung</option>
    </select>
  </div>
</div>
```

## Varianten und Zustände

- Fehler: `aria-invalid="true"` am `<select>`, Fehlertext wie beim Feld (`field.md`).
- Gesperrt: `disabled`, Grund daneben.
- Höhe immer `--size-control-md` — sitzt bündig neben Feld und Button.

## Barrierefreiheit

- Natives `<select>`: Tastatur, Screenreader und die Telefon-Auswahl kommen vom Browser.
- Schrift 16 px, auch in den Optionen (sonst zoomt iOS, und die Liste wird winzig).

## Tu / Lass

- **Tu:** für 2–3 Möglichkeiten lieber Radios (`choice.md`) oder den Segment-Umschalter.
- **Lass:** eigene Dropdown-Listen aus `<div>`s oder eine Bibliothek dafür.
