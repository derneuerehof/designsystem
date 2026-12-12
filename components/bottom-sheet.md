# Bottom-Sheet

Ein Blatt, das von unten hereinfährt: für Formulare und längere Inhalte auf dem Telefon.
Verhalten (Fokus, `inert`, Scroll-Sperre, Escape, Stapel) kommt aus `bottom-sheet.js`.

```html
<div class="rh-sheet" id="wunsch" hidden data-dismiss="explicit">
  <div class="rh-sheet__scrim"></div>
  <div class="rh-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="wunsch-titel">
    <div class="rh-sheet__header">
      <h2 class="rh-sheet__title" id="wunsch-titel">Wunsch eintragen</h2>
      <button class="rh-sheet__close" type="button" aria-label="Schließen"><!-- icons/close.svg --></button>
    </div>
    <div class="rh-sheet__body"><!-- Felder --></div>
    <div class="rh-sheet__footer">
      <button class="rh-button rh-sheet__close" type="button" data-variant="secondary">Abbrechen</button>
      <button class="rh-button" type="submit" form="wunsch-form">Eintragen</button>
    </div>
  </div>
</div>
```

## API

```js
import { openSheet, closeSheet } from "@derneuerehof/designsystem/bottom-sheet.js";

openSheet(sheet, { trigger: button }); // trigger: wohin der Fokus zurückkehrt (Standard: activeElement)
closeSheet(sheet);                     // reason "api"
sheet.addEventListener("rh-sheet-close", (e) => e.detail.reason); // escape | scrim | close-button | api
```

- Klick auf `.rh-sheet__close` (Kreuz oder „Abbrechen“) schließt; Escape schließt das oberste Sheet.
- Klick auf den Scrim schließt — außer mit `data-dismiss="explicit"` (Formulare mit Eingaben).
- Sheets lassen sich stapeln; jedes schließt einzeln, der Fokus kehrt zum jeweiligen Auslöser zurück.
- Ein Toast (`popover`) bleibt bei offenem Sheet bedienbar.

## Einbindung

**Schlichtes HTML** — Auslöser ausdrücklich übergeben (Safari fokussiert Buttons beim Klick nicht):

```html
<script type="module">
  import { openSheet } from "/node_modules/@derneuerehof/designsystem/js/bottom-sheet.js";
  const button = document.getElementById("wunsch-oeffnen");
  button.onclick = () => openSheet(document.getElementById("wunsch"), { trigger: button });
</script>
```

**React** — selbst unter `<body>` rendern (dann hängt das Modul nichts um), Zustand über das Ereignis nachziehen:

```jsx
function WunschSheet({ open, onClose, trigger }) {
  const ref = useRef(null);
  const onCloseRef = useRef(onClose); // aktuelle Funktion, ohne den Effekt neu zu starten
  onCloseRef.current = onClose;
  const [mounted, setMounted] = useState(false); // Next rendert auch auf dem Server: dort gibt es kein document
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const sheet = ref.current;
    if (!open || !sheet) return;
    const close = () => onCloseRef.current();
    sheet.addEventListener("rh-sheet-close", close);
    openSheet(sheet, { trigger });
    return () => { sheet.removeEventListener("rh-sheet-close", close); closeSheet(sheet); };
  }, [open, mounted, trigger]);
  if (!mounted) return null;
  return createPortal(<div className="rh-sheet" ref={ref} hidden>…</div>, document.body);
}
```

**Django-Template** — das Sheet steht im Template ganz unten in `<body>`:

```django
{% load static %}
<button class="rh-button" type="button" data-sheet="wunsch">Wunsch eintragen</button>
{% include "sheets/wunsch.html" %}
<script type="module">
  import { openSheet } from "{% static 'designsystem/js/bottom-sheet.js' %}";
  for (const b of document.querySelectorAll("[data-sheet]"))
    b.onclick = () => openSheet(document.getElementById(b.dataset.sheet), { trigger: b });
</script>
```

## Barrierefreiheit

- Panel mit `role="dialog"`, `aria-modal="true"`, `aria-labelledby` auf den Titel.
- Fokus beim Öffnen aufs erste Feld (ohne Feld: auf den Titel), beim Schließen zurück zum Auslöser.
- Der Rest der Seite ist `inert`, solange das Sheet offen ist — Tab und Vorleser bleiben im Sheet.
- Bei reduzierter Bewegung blendet das Sheet nur ein und aus.

## Tu / Lass

- **Tu:** unten immer ein „Abbrechen“ in Daumenreichweite.
- **Tu:** `data-dismiss="explicit"`, sobald das Sheet Eingaben enthält.
- **Lass:** kurze Ja/Nein-Fragen im Sheet (dafür Dialog), eigene Tab-Fallen oder Scroll-Sperren.
