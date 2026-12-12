/**
 * Bottom-Sheet — das einzige JavaScript des Designsystems. ES-Modul, ohne Abhängigkeiten.
 *
 *   import { openSheet, closeSheet } from "@derneuerehof/designsystem/bottom-sheet.js";
 *   openSheet(document.getElementById("wunsch"), { trigger: button });
 *   sheet.addEventListener("rh-sheet-close", (e) => e.detail.reason); // escape | scrim | close-button | api
 *
 * Struktur und Regeln: components/bottom-sheet.md.
 */

const stack = []; // offene Sheets, das oberste zuletzt
const triggers = new WeakMap();
const ours = new Set(); // Elemente, die WIR auf inert gesetzt haben — fremde inert bleiben unberührt
let savedOverflow = "";
let listening = false;

/**
 * Alles unter <body> außer dem obersten Sheet, Popovers (Toast mit „Rückgängig“) und Dialogen
 * (Bestätigung über dem Sheet, etwa „Wunsch löschen?“) wird inert.
 */
function syncInert() {
  const top = stack.at(-1);
  const wanted = new Set(
    top ? [...document.body.children].filter((el) => el !== top && !el.matches("[popover], dialog, [data-closing]")) : [],
  );
  for (const el of ours) if (!wanted.has(el)) (el.inert = false), ours.delete(el);
  for (const el of wanted) if (!el.inert) (el.inert = true), ours.add(el);
}

function onKeyDown(event) {
  // Nur das oberste Sheet reagiert — Escape schließt nie zwei auf einmal. Liegt ein modaler
  // Dialog darüber, gehört Escape ihm.
  if (event.key !== "Escape" || !stack.length || event.defaultPrevented || document.querySelector("dialog:modal")) return;
  event.preventDefault();
  closeSheet(stack.at(-1), "escape");
}

function onClick(event) {
  const top = stack.at(-1);
  if (!top?.contains(event.target)) return;
  if (event.target.closest(".rh-sheet__close")) closeSheet(top, "close-button");
  else if (event.target.closest(".rh-sheet__scrim") && top.dataset.dismiss !== "explicit") closeSheet(top, "scrim");
}

export function openSheet(el, { trigger = document.activeElement } = {}) {
  // Erst beim ersten Öffnen lauschen: so lässt sich das Modul auch dort importieren, wo es kein document gibt (SSR).
  if (!listening) {
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    listening = true;
  }
  if (stack.includes(el)) return; // schon offen: nicht doppelt zählen

  /*
   * Direkt unter <body>: ein Vorfahre mit transform oder laufender Animation (etwa rh-pop)
   * macht sich zum Bezugsrahmen für position: fixed — das Sheet hinge dann am Abschnitt statt
   * am Fensterrand. Nur umhängen, wenn nötig: Frameworks rendern es selbst dorthin
   * (React: createPortal), und ein Umhängen kollidierte mit ihrem DOM-Abgleich.
   */
  if (el.parentElement !== document.body) document.body.append(el);

  if (!stack.length) {
    // Den vorigen Wert merken statt auf "" zu setzen — die Seite hatte vielleicht selbst einen.
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  stack.push(el);
  triggers.set(el, trigger);
  el.style.zIndex = `calc(var(--z-sheet) + ${stack.length})`;
  el.removeAttribute("data-closing");
  el.inert = false;
  el.hidden = false;
  syncInert();

  // Fokus aufs erste Feld; ohne Feld auf den Titel, damit der Vorleser sagt, worum es geht.
  const field = el.querySelector(".rh-sheet__panel :is(input:not([type=hidden]), select, textarea):not(:disabled)");
  const title = el.querySelector(".rh-sheet__title");
  if (!field && title) title.tabIndex = -1;
  (field ?? title ?? el.querySelector(".rh-sheet__panel"))?.focus({ preventScroll: true });
}

export function closeSheet(el, reason = "api") {
  const at = stack.indexOf(el);
  if (at === -1) return;
  stack.splice(at, 1);
  el.dispatchEvent(new CustomEvent("rh-sheet-close", { bubbles: true, detail: { reason } }));

  // Ausgangsanimation über data-closing; währenddessen ist das Sheet nicht mehr bedienbar.
  el.setAttribute("data-closing", "");
  syncInert();
  el.inert = true;
  if (!stack.length) document.body.style.overflow = savedOverflow;

  // Zurück zum Auslöser — außer er ist inzwischen aus dem DOM verschwunden.
  const trigger = triggers.get(el);
  if (trigger?.isConnected && trigger !== document.body) trigger.focus({ preventScroll: true });
  else if (el.contains(document.activeElement)) document.activeElement.blur();

  // Danach verbergen — auch ohne laufende Animation, sonst bliebe das Sheet stehen. Nur auf Scrim
  // und Panel warten: ein Spinner darin läuft endlos, sein finished käme nie.
  Promise.allSettled([...el.children].flatMap((n) => n.getAnimations()).map((a) => a.finished)).then(() => {
    if (!el.hasAttribute("data-closing")) return; // inzwischen wieder geöffnet
    el.removeAttribute("data-closing");
    el.inert = false;
    el.hidden = true;
  });
}
