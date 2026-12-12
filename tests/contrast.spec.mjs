import { test, expect } from "@playwright/test";
import { contrastRatio, deltaEOklab } from "../patterns/contrast.js";
import { THEMES, open } from "./helpers.mjs";

const TONES = ["neutral", "brand", "success", "warning", "error", "info"];
const c = (n) => `--color-${n}`;

/** Paare laut Korrektur-Spec Abschnitt 8 „Kontrastprüfung“: [Vordergrund, Hintergrund, Ziel]. */
function pairs() {
  const p = [];
  const add = (fgs, bgs, min) => fgs.forEach((f) => bgs.forEach((b) => p.push([c(f), c(b), min])));
  add(["text", "text-secondary", "text-muted"], ["surface", "bg", "surface-muted", "brand-soft"], 4.5);
  for (const t of TONES) {
    add([`${t}-strong`], [`${t}-soft`, "surface", "bg", "surface-muted"], 4.5);
    add(["on-solid"], [`${t}-solid`, `${t}-strong`], 4.5);
    add([t], ["surface", "bg"], 3);
  }
  add(["border-control"], ["surface", "bg", "surface-muted"], 3);
  add(["focus"], ["surface", "bg", "surface-muted", ...TONES.map((t) => `${t}-soft`)], 3);
  add(["focus-inverse", "inverse-accent"], ["inverse-surface"], 3);
  add(["inverse-text", "inverse-text-muted"], ["inverse-surface"], 4.5);
  add(["skeleton"], ["surface", "bg"], 1.3);
  add(["brand"], ["surface"], 4.5); // Wortmarke: „Neuer Re:hof“ ist Text in Markenfarbe
  return p;
}

for (const theme of THEMES) {
  test(`Kontrast-Matrix (${theme || "hof"})`, async ({ page }) => {
    await open(page, { theme });
    const names = [...new Set(pairs().flatMap(([f, b]) => [f, b]))];
    const colors = await page.evaluate(async (list) => {
      const { tokenColor } = await import("/patterns/contrast.js");
      return Object.fromEntries(list.map((n) => [n, tokenColor(n)]));
    }, names);
    const failures = pairs()
      .map(([f, b, min]) => [f, b, min, contrastRatio(colors[f], colors[b])])
      .filter(([, , min, ratio]) => ratio < min)
      .map(([f, b, min, ratio]) => `${f} auf ${b}: ${ratio.toFixed(2)} < ${min}`);
    expect(failures).toEqual([]);
  });

  test(`Marke und Fehler unterscheidbar (${theme || "hof"})`, async ({ page }) => {
    await open(page, { theme });
    const [brand, error] = await page.evaluate(async () => {
      const { tokenColor } = await import("/patterns/contrast.js");
      return [tokenColor("--color-brand"), tokenColor("--color-error")];
    });
    expect(deltaEOklab(brand, error)).toBeGreaterThanOrEqual(0.08);
  });
}
