# App-Hülle

Rahmen einer App: Kopfzeile, Navigation, Inhalt — als Kopfzeile oder mit Seitennavigation.

```html
<div class="rh-shell" data-variant="topbar">
  <header class="rh-shell__header">
    <a class="rh-wordmark" href="/"><span class="rh-wordmark__hof">Neuer Re:hof</span><span class="rh-wordmark__app">Wunschzettel</span></a>
    <a class="rh-button" data-variant="ghost" data-size="sm" href="/logout">Abmelden</a>
  </header>
  <nav class="rh-shell__nav rh-tabs" aria-label="Hauptnavigation">
    <a href="/kalender" aria-current="page">Kalender</a>
    <a href="/wuensche">Meine Wünsche</a>
  </nav>
  <main class="rh-shell__main">…</main>
</div>
```

Büro mit Seitennavigation: `data-variant="sidebar"`, das `<nav class="rh-shell__nav">` ohne `rh-tabs`.

## Varianten

| Variante | Für | Verhalten |
|---|---|---|
| `topbar` | Mitglieder, Telefon zuerst | Kopfzeile klebt oben, Navigation als Tabs darunter |
| `sidebar` | Büro am Desktop | ab 64rem Navigation links in dunklen Inverse-Farben, aktive Seite mit Seitenstrich; darunter als Zeile, aktive Seite nur unterstrichen (ohne Fläche) |

## Barrierefreiheit

- Aktuelle Seite per `aria-current="page"`.
- Der erste Eintrag im Kopf ist die Wortmarke (`rh-wordmark`); alles danach steht rechts.
- Container Queries in Seiten beziehen sich auf `rh-shell__main` (`container-type: inline-size`).

## Tu / Lass

- **Tu:** „Abmelden“ immer als sichtbarer Text.
- **Lass:** Abmelden als Icon, Navigation hinter einem Hamburger-Menü bei 2–4 Einträgen.
