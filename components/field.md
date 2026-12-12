# Feld

Ein beschriftetes Eingabefeld mit optionalem Hinweis und Fehlertext.

```html
<div class="rh-field">
  <label class="rh-field__label" for="tel">Telefon</label>
  <input class="rh-input" id="tel" type="tel" aria-describedby="tel-hint tel-error" aria-invalid="true" />
  <p class="rh-field__hint" id="tel-hint">Für Rückfragen zur Buchung.</p>
  <p class="rh-field__error" id="tel-error">Bitte eine Nummer mit Vorwahl eingeben.</p>
</div>
```

`rh-input` gilt für `<input>` (Text, E-Mail, Datum, Zahl …) und `<textarea>`. Selects: `select.md`.

## Varianten und Zustände

| Zustand | So |
|---|---|
| Fehler | `aria-invalid="true"` auf der Eingabe, `rh-field__error` darunter, beides per `aria-describedby` |
| gesperrt | `disabled`, Grund als `rh-field__hint` daneben, verknüpft |

Beim Absenden mit Fehlern: **ein** Banner oben (`rh-banner` mit `role="alert"`), Fokus dorthin,
darin Links zu den fehlerhaften Feldern (`<a href="#tel">Telefon</a>`).

## Barrierefreiheit

- Jede Eingabe hat ein sichtbares `<label for>`. Dann kein zusätzliches `aria-label`.
- Kein `role="alert"` je Feld — die Zusammenfassung oben meldet, das Feld beschreibt.
- Die Eingabe schreibt in `--text-body` (16 px); nie kleiner, sonst zoomt iOS.

## Tu / Lass

- **Tu:** Fehlertext sagt, was zu tun ist („mit Vorwahl eingeben“), nicht nur „ungültig“.
- **Tu:** Felder aktiv lassen und beim Absenden erklären, was fehlt.
- **Lass:** Platzhalter statt Label; Fehler nur über die rote Farbe.
