# Button

Löst eine Aktion aus; als `<a class="rh-button">` auch für Navigation, die wie ein Knopf aussehen soll.

```html
<button class="rh-button" type="button">Speichern</button>
<button class="rh-button" type="button" data-variant="secondary">Abbrechen</button>
<button class="rh-button" type="button" data-tone="danger">Wunsch löschen</button>
<a class="rh-button" data-variant="ghost" href="/hilfe">Hilfe</a>
```

## Varianten

| Attribut | Werte | Wirkung |
|---|---|---|
| `data-variant` | `primary` (Standard) · `secondary` · `ghost` | gefüllt · Rand · nur Text |
| `data-tone` | `brand` (Standard) · `neutral` · `danger` | `danger` = destruktive Absicht, nutzt `--color-error-*` |
| `data-size` | `sm` · `md` (Standard) · `lg` | Höhe `--size-control-sm/md/lg`, folgt `data-density` |

`danger` gibt es nur am Button. Hinweise, Pills und Toasts nutzen Zustands-Töne (`error`, `warning` …).

Ladezustand — die App setzt Attribut, Text und Sperre; das CSS zeigt nur den Spinner:

```js
button.setAttribute("aria-busy", "true");
button.textContent = "Speichert …";
await speichern();
button.removeAttribute("aria-busy");
button.textContent = "Speichern";
```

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
- **Lass:** `opacity` für gesperrt, eigene Farben, `white-space: nowrap`.
- **Lass:** einen `<div>` mit Klick-Handler statt `<button>`.
