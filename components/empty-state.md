# Leerzustand

Steht dort, wo noch nichts ist, und sagt, was als Nächstes zu tun ist.

```html
<div class="rh-empty-state">
  <p class="rh-empty-state__title">Noch keine Wünsche</p>
  <p>Trag ein, wann du gern auf dem Hof wärst.</p>
  <div class="rh-empty-state__action">
    <a class="rh-button" href="/wuensche/neu">Wunsch eintragen</a>
  </div>
</div>
```

## Teile

- `rh-empty-state__title`: was fehlt, in Alltagssprache.
- Absatz: warum es sich lohnt oder was passiert.
- `rh-empty-state__action`: genau eine Handlung (Button oder Link).

## Barrierefreiheit

- Der Titel ist Text, keine Überschrift — außer der Leerzustand ist der Hauptinhalt der Seite.

## Tu / Lass

- **Tu:** immer eine Handlungsaufforderung, wenn die Person etwas tun kann.
- **Lass:** „Keine Daten“, „Leer“ oder ein Bild ohne Text.
