import { readFileSync } from "node:fs";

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
