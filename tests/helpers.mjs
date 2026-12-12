import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";

export const THEMES = ["", "office"];
export const DENSITIES = ["", "compact", "kiosk"];
export const ALL_COMBOS = THEMES.flatMap((theme) => DENSITIES.map((density) => ({ theme, density })));
/** Reduzierte Matrix für Vergleichsbilder (Korrektur-Spec Abschnitt 8). */
export const VISUAL_COMBOS = [
  { theme: "", density: "" },
  { theme: "", density: "kiosk" },
  { theme: "office", density: "compact" },
];
export const comboName = ({ theme, density }) => `${theme || "hof"}-${density || "standard"}`;

/** Komponenten-Abschnitte der Pattern-Library, beim Sammeln der Tests aus dem HTML gelesen. */
export const SECTIONS = [
  ...readFileSync(new URL("../patterns/index.html", import.meta.url), "utf8").matchAll(
    /<section id="([\w-]+)"[^>]*data-component/g,
  ),
].map((m) => m[1]);

/** Öffnet die Pattern-Library in Theme/Dichte/Breite und wartet auf die Schrift. */
export async function open(page, { theme = "", density = "", width = 390 } = {}) {
  await page.setViewportSize({ width, height: 900 });
  const q = new URLSearchParams();
  if (theme) q.set("theme", theme);
  if (density) q.set("density", density);
  await page.goto(`./?${q}`);
  await page.evaluate(() => document.fonts.ready);
}

/** Wert eines Farb-Tokens als [r, g, b, a], im Browser gemessen. */
export const tokenColor = (page, name) =>
  page.evaluate(async (n) => (await import("/patterns/contrast.js")).tokenColor(n), name);

/** Hängt ein Stück HTML an <main> und gibt seinen Locator zurück. */
export async function fixture(page, html, id = "fixture") {
  await page.evaluate(
    ([h, i]) => {
      const box = Object.assign(document.createElement("div"), { id: i, innerHTML: h });
      document.querySelector("main").append(box);
    },
    [html, id],
  );
  return page.locator(`#${id}`);
}

/** CSS-Farbe eines Tokens, wie getComputedStyle sie für deckende Farben meldet. */
/**
 * Prüft, dass eine berechnete Farbe dem Token entspricht. Beide Seiten laufen durch dieselbe
 * Canvas-Umrechnung (±1 je Kanal): Browser melden OKLCH-Werte als „oklch(…)“, nicht als rgb.
 * `pseudo` z. B. "::after". Wartet wie toHaveCSS, bis Übergänge (Hover) fertig sind.
 */
export async function expectColor(locator, prop, token, pseudo) {
  await expect
    .poll(() =>
      locator.evaluate(async (el, [prop, token, pseudo]) => {
        const { toRgba, tokenColor } = await import("/patterns/contrast.js");
        const actual = toRgba(getComputedStyle(el, pseudo).getPropertyValue(prop));
        const wanted = tokenColor(token);
        const same = actual.every((v, i) => Math.abs(v - wanted[i]) <= (i < 3 ? 1 : 0.01));
        return same ? "gleich" : `${prop} [${actual}] ≠ ${token} [${wanted}]`;
      }, [prop, token, pseudo ?? null]),
    )
    .toBe("gleich");
}

/** Läuft der Inhalt des Elements über seine Box hinaus? */
export const overflows = (locator) => locator.evaluate((el) => el.scrollWidth > el.clientWidth + 1);

export const LONG = "Grundstücksverwaltungsversammlung";

/** Prüft, dass ein langes deutsches Wort im Element bei 200 px Breite umbricht statt überzulaufen. */
export async function expectNoOverflow(page, html, selector) {
  const box = await fixture(page, `<div style="inline-size: 200px">${html}</div>`, "long");
  const el = box.locator(selector);
  expect(await overflows(el)).toBe(false);
  expect(await box.locator(":scope > div").evaluate((d) => d.scrollWidth <= 200)).toBe(true);
}

