# Wortmarke

Name des Hofs und der App, oben links in jeder App und groß auf der Anmeldeseite.

```html
<a class="rh-wordmark" href="/">
  <span class="rh-wordmark__hof">Neuer Re:hof</span>
  <span class="rh-wordmark__app">Wunschzettel</span>
</a>
```

## Teile

- `rh-wordmark__hof`: immer wörtlich „Neuer Re:hof“, in Markenfarbe.
- `rh-wordmark__app`: der Name der App, z. B. „Wunschzettel“ oder „Hofbüro“.

## Varianten

| Variante | Für |
|---|---|
| ohne `data-size` | erstes Kind in `rh-shell__header` |
| `data-size="lg"` | Anmeldeseite: größer, zentriert |

## Barrierefreiheit

- Ein Link zur Startseite der App; der sichtbare Text ist der Name, kein `aria-label` nötig.
- `<title>` nach dem Muster „Seite · Neuer Re:hof Wunschzettel“.

## Tu / Lass

- **Tu:** in der App-Hülle als erstes Kind im Kopf, damit „Abmelden“ rechts steht.
- **Lass:** eigene Farben, festes `opsz` oder `SOFT`, ein Logo-Bild statt Text, die Wortmarke
  in der dunklen Seitenleiste (der Kopf der Hülle ist auch im Büro hell).
