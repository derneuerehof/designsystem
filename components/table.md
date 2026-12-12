# Tabelle

Daten in Zeilen und Spalten, etwa Buchungen oder Abrechnungen im Büro.

```html
<div class="rh-table">
  <table>
    <caption class="rh-visually-hidden">Buchungen im Juli</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending"><button type="button">Partei</button></th>
        <th scope="col" data-type="number">Nächte</th>
        <th scope="col" data-type="amount">Betrag</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Bauer</td><td data-type="number">5</td><td data-type="amount">210,00 €</td></tr>
    </tbody>
  </table>
</div>
```

## Varianten und Zustände

| Was | So |
|---|---|
| Zahl (Anzahl, Nächte) | `data-type="number"` an `th` und `td`: rechtsbündig |
| Betrag, Summe | `data-type="amount"`: rechtsbündig in Mono, damit die Stellen untereinander stehen |
| sortierbar | `<button>` im `th`; die sortierte Spalte trägt `aria-sort="ascending"` bzw. `"descending"` |
| Zeilenkopf | `<th scope="row">` in `tbody`: sieht aus wie eine Zelle, klebt nicht |

Zeilenhöhe und Schrift folgen der Dichte (`data-density` auf `<html>`).

## Barrierefreiheit

- `<caption>` (sichtbar oder `rh-visually-hidden`) und `scope="col"` an den Köpfen.
- Sortieren über einen echten `<button>` — Tastatur und Vorleser funktionieren dann von selbst.
- Schmal scrollt die Tabelle waagerecht im eigenen Rahmen; die Seite bleibt stehen. Enthält sie
  nichts Fokussierbares, bekommt der Rahmen `tabindex="0" role="region" aria-label="…"`, damit er
  per Tastatur scrollbar ist.

## Tu / Lass

- **Tu:** Köpfe in Satzschreibung („Betrag“, nicht „BETRAG“).
- **Tu:** Beträge immer mit `data-type="amount"` — Fraunces hat keine gleich breiten Ziffern.
- **Lass:** Tabellen fürs Layout; mehr als 6–7 Spalten auf dem Telefon (dann lieber Karten).
