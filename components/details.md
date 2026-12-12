# Details

Aufklappbarer Abschnitt für Zusatzwissen, das nicht jede Person braucht.

```html
<details class="rh-details">
  <summary>Wie wird gelost?</summary>
  <p>Bei Überbuchung entscheidet eine öffentliche Losnummer die Reihenfolge.</p>
</details>
```

## Zustände

- offen: Attribut `open` (vom Browser gesetzt, auch beim Suchen im Text).

## Barrierefreiheit

- Natives `<details>`: Tastatur, Vorlesen und Zustand liefert der Browser.
- Fokusring auf dem `summary`; Tippfläche mindestens 44 px hoch.

## Tu / Lass

- **Tu:** FAQ, Erklärungen, selten gebrauchte Einstellungen.
- **Lass:** Pflichtangaben oder Fehler in zugeklappten Abschnitten verstecken.
