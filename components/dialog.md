# Dialog und SidePanel

Modaler Dialog für kurze Entscheidungen; als `data-variant="side"` ein SidePanel rechts.

```html
<button class="rh-button" type="button" onclick="loeschen.showModal()">Löschen …</button>

<dialog class="rh-dialog" id="loeschen" closedby="any" aria-labelledby="loeschen-titel">
  <form method="dialog">
    <div class="rh-dialog__header">
      <h2 class="rh-dialog__title" id="loeschen-titel">Wunsch vom 12. Juli löschen?</h2>
      <button class="rh-dialog__close" value="abbrechen" aria-label="Schließen"><!-- icons/close.svg --></button>
    </div>
    <div class="rh-dialog__body"><p>Die 5 Nächte gehen zurück in euer Kontingent.</p></div>
    <div class="rh-dialog__footer">
      <button class="rh-button" data-variant="secondary" value="abbrechen">Abbrechen</button>
      <button class="rh-button" data-tone="danger" value="loeschen">Wunsch löschen</button>
    </div>
  </form>
</dialog>
```

Ergebnis lesen: `dialog.addEventListener("close", () => dialog.returnValue === "loeschen" && …)`.

## Varianten

- Standard: mittig, `--width-dialog`.
- `data-variant="side"`: rechts angedockt, volle Höhe, `--width-sidepanel`; ebenfalls `showModal()`.
- `closedby="any"` (Klick daneben schließt) für Dialoge ohne Eingaben;
  `closedby="closerequest"` für Dialoge mit Eingaben — kein Datenverlust durch Fehlklick.
  Kennt ein Browser `closedby` nicht, schließt der Dialog über Knopf und Escape.

## Wann was

| Muster | Wann |
|---|---|
| Dialog | kurze Bestätigung oder Entscheidung, auch destruktiv |
| Bottom-Sheet | Formulare und längere Inhalte auf dem Telefon (`bottom-sheet.md`) |
| SidePanel | Detailansicht/Bearbeiten neben einer Liste, Büro am Desktop |
| Toast | Bestätigung nach Erfolg (`toast.md`) |

## Barrierefreiheit

- Immer `showModal()` — Fokus, Escape, Top Layer, Fokus-Rückgabe und Scroll-Sperre kommen dann vom Browser/CSS.
- `aria-labelledby` auf den Titel; Schließen-Knopf mit `aria-label`.

## Tu / Lass

- **Tu:** Titel als Frage, Primärknopf mit Verb („Wunsch löschen“), nie nur „OK“.
- **Tu:** „Abbrechen“ links, Primär rechts; schmal steht Primär automatisch oben.
- **Lass:** lange Formulare im Dialog auf dem Telefon (dafür Bottom-Sheet), Dialog im Dialog.
