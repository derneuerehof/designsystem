# Button

Löst eine Aktion aus; als `<a class="rh-button">` auch für Navigation, die wie ein Knopf aussehen soll.

```html
<button class="rh-button" type="button">Speichern</button>
<button class="rh-button" type="button" data-variant="secondary">Abbrechen</button>
<button class="rh-button" type="button" data-variant="secondary" data-tone="error">Wunsch löschen</button>
<a class="rh-button" data-variant="ghost" href="/hilfe">Hilfe</a>
```

## Varianten

| Attribut | Werte | Wirkung |
|---|---|---|
| `data-variant` | `primary` (Standard) · `secondary` · `ghost` | gefüllt · Rand · nur Text |
| `data-tone` | `brand` (Standard) · `neutral` · `error` | `error` = destruktive Absicht, nutzt `--color-error-*` |
| `data-size` | `sm` · `md` (Standard) · `lg` | Höhe `--size-control-sm/md/lg`, folgt `data-density` |

`error` heißt wie bei Banner und Pill, meint am Button aber die Absicht der Aktion, keinen Zustand.
`danger` ist der alte Name und wirkt weiter gleich; neu immer `error` schreiben.

Ladezustand — die App setzt Attribut, Text und Sperre; das CSS zeigt nur den Spinner:

```js
async function onSave(button) {
  // Das CSS sperrt nur die Maus — Enter und Leertaste lösen weiter aus. Darum hier abfangen.
  if (button.getAttribute("aria-busy") === "true") return;
  button.setAttribute("aria-busy", "true");
  button.textContent = "Speichert …";
  try {
    await speichern();
  } finally {
    button.removeAttribute("aria-busy");
    button.textContent = "Speichern";
  }
}
```

Nicht zusätzlich `aria-disabled` setzen: Das färbt den Knopf grau, und der Spinner verliert seine Fläche.

Damit die Breite nicht springt, gib dem Button in der App ein `min-inline-size`.

## Barrierefreiheit

- Immer ≥ 44 × 44 px; nie `height`, immer `min-height` (lange Wörter brechen um).
- Icon-only-Knöpfe brauchen `aria-label`; „Abmelden“ nie nur als Icon.
- Gesperrt: lieber aktiv lassen und beim Absenden erklären, was fehlt. Muss er gesperrt sein, steht
  der Grund daneben und ist per `aria-describedby` verknüpft.
- `<button>` bekommt `type="button"`, außer er soll ein Formular absenden.

## Tu / Lass

- **Tu:** eine Primäraktion je Bereich; destruktive Bestätigung mit Verb („Wunsch löschen“), nie „OK“.
- **Tu:** nebeneinander „Abbrechen“ links, Primär rechts; gestapelt Primär oben.
- **Tu:** gefüllter Danger-Button nur im Bestätigungsdialog. Davor — in Listen, Karten,
  Formularen — `data-variant="secondary"` oder `"ghost"`; der Dialog fragt dann nach. Gefüllt
  sehen Danger und Marke bei Rot-Grün-Schwäche fast gleich aus (F28).
- **Lass:** `opacity` für gesperrt, eigene Farben, `white-space: nowrap`.
- **Lass:** einen `<div>` mit Klick-Handler statt `<button>`.
