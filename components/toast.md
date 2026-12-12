# Toast

Kurze Bestätigung nach einer erfolgreichen Aktion, optional mit „Rückgängig“.

```html
<!-- direktes Kind von <body> -->
<div class="rh-toast" popover="manual" data-tone="success">
  <p role="status"></p>
  <button class="rh-toast__action" type="button">Rückgängig</button>
  <button class="rh-toast__close" type="button" aria-label="Schließen"><!-- icons/close.svg --></button>
</div>
```

```js
function showToast(toast, text, ms = 6000) {
  toast.showPopover();
  // Text erst im nächsten Frame, sonst liest VoiceOver ihn oft nicht vor.
  requestAnimationFrame(() => (toast.querySelector('[role="status"]').textContent = text));
  let timer = setTimeout(() => toast.hidePopover(), ms);
  const pause = () => clearTimeout(timer);
  const resume = () => (timer = setTimeout(() => toast.hidePopover(), ms));
  toast.onmouseenter = toast.onfocusin = pause;
  toast.onmouseleave = toast.onfocusout = resume;
  toast.querySelector(".rh-toast__close").onclick = () => toast.hidePopover();
}
```

## Varianten

`data-tone`: `neutral` (Standard, ohne Icon) · `success` · `info` · `warning`. **Kein `error`.**

## Barrierefreiheit

- `popover="manual"` (nicht `auto`: das schlösse bei jedem Klick daneben).
- Mindestens 6 s sichtbar, pausiert bei Hover und Fokus; Schließen-Knopf 44 × 44 px.
- Liegt direkt unter `<body>` — so bleibt „Rückgängig“ auch bei offenem Bottom-Sheet bedienbar.

## Tu / Lass

- **Tu:** „Gespeichert.“, „Wunsch gelöscht.“ — kurz, mit Punkt.
- **Lass:** Fehler im Toast (gehören ans Feld oder in ein Banner), mehrere Toasts übereinander,
  Toasts für Dinge, die man nachlesen können muss.
