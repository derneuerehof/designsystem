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
- Wenig Platz (schmales Telefon, große Schrift): unter 18rem Breite des Elternelements stehen die
  Optionen untereinander, jede in voller Breite. Es scrollt nichts weg.
- Im Windows-Kontrastmodus ist die gewählte Option in `Highlight` gefüllt.

## Einbau

Das Elternelement wird zum Container (`container-type: inline-size`), damit der Umschalter seine
Breite kennt. Setz ihn deshalb in ein Blockelement (Formular, Abschnitt, Karte), nicht als
Inhalt-breites Kind in eine Flex-Zeile: dort hätte das Elternelement keine eigene Breite mehr.

## Tu / Lass

- **Tu:** höchstens 3 kurze Optionen, die sofort wirken (Ansicht umschalten, Filter).
- **Lass:** als Seitennavigation verwenden — dafür Tabs mit Links (`tabs.md`).
- **Lass:** Filter-Chips oder eigene Umschalter daneben.
