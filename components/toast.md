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
// Mit „Rückgängig“ 10 s statt 6 s: auf Touch gibt es kein Pausieren per Maus.
function showToast(toast, text, ms = toast.querySelector(".rh-toast__action") ? 10000 : 6000) {
  const status = toast.querySelector('[role="status"]');
  const hide = () => toast.hidePopover();
  // Ein Zeitgeber je Toast; pausiert, solange Maus oder Fokus drin sind.
  const start = () => {
    clearTimeout(toast.rhTimer);
    if (!toast.matches(":hover, :focus-within")) toast.rhTimer = setTimeout(hide, ms);
  };
  status.textContent = "";
  if (!toast.matches(":popover-open")) toast.showPopover();
  // Text erst im nächsten Frame, sonst liest VoiceOver ihn oft nicht vor.
  requestAnimationFrame(() => (status.textContent = text));
  start();
  toast.onmouseenter = toast.onfocusin = () => clearTimeout(toast.rhTimer);
  toast.onmouseleave = toast.onfocusout = () => requestAnimationFrame(start);
  toast.querySelector(".rh-toast__close").onclick = hide;
}
```

„Rückgängig“: Die App nimmt die Aktion zurück, blendet die Aktion mit `hidden` aus, gibt den Fokus
an den Auslöser zurück und bestätigt kurz.

```js
undo.onclick = () => {
  // Aktion zurücknehmen …
  undo.hidden = true;
  trigger.focus();
  showToast(toast, "Wiederhergestellt.", 6000);
};
```

Vor dem nächsten Toast mit Aktion `undo.hidden = false` setzen.

## Varianten

`data-tone`: `neutral` (Standard, ohne Icon) · `success` · `info` · `warning`. **Kein `error`.**

## Barrierefreiheit

- `popover="manual"` (nicht `auto`: das schlösse bei jedem Klick daneben).
- 6 s sichtbar, mit „Rückgängig“ 10 s (auf Touch gibt es kein Pausieren); pausiert bei Hover und Fokus; ein neuer Aufruf zählt neu. Schließen-Knopf 44 × 44 px.
- Liegt direkt unter `<body>` — so bleibt „Rückgängig“ auch bei offenem Bottom-Sheet bedienbar.

## Tu / Lass

- **Tu:** „Gespeichert.“, „Wunsch gelöscht.“ — kurz, mit Punkt.
- **Lass:** Fehler im Toast (gehören ans Feld oder in ein Banner), mehrere Toasts übereinander,
  Toasts für Dinge, die man nachlesen können muss.
