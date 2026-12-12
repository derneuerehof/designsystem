# Banner

Ein Hinweis in der Seite: Information, Erfolg, Warnung oder Fehler.

```html
<div class="rh-banner" data-tone="warning" role="status">
  <p class="rh-banner__title">Noch 3 Nächte</p>
  <p>Dein Kontingent für diese Runde ist fast aufgebraucht.</p>
</div>
```

Fehler-Zusammenfassung nach dem Absenden (Fokus per `banner.focus()` dorthin):

```html
<div class="rh-banner" data-tone="error" role="alert" tabindex="-1">
  <p class="rh-banner__title">Zwei Angaben fehlen</p>
  <p><a href="#tel">Telefon</a> · <a href="#anreise">Anreise</a></p>
</div>
```

## Varianten

`data-tone`: `info` (Standard) · `success` · `warning` · `error` — jeweils mit eigenem Icon.

## Barrierefreiheit

- `role="status"` für ruhige Hinweise, `role="alert"` nur für Fehler, die sofort wichtig sind.
- Das Icon kommt per CSS; der Text muss allein verständlich sein.

## Tu / Lass

- **Tu:** ein Fehler-Banner oben, die Einzelfehler am Feld (`field.md`).
- **Lass:** farbige Seitenstreifen, Banner als Toast-Ersatz, mehrere Banner übereinander.
