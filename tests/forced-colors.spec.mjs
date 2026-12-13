import { test, expect } from "@playwright/test";
import { fixture, open } from "./helpers.mjs";

/*
 * Windows-Kontrastmodus: der Browser ersetzt Farben durch Systemfarben, wirft Schatten und
 * Verläufe weg. Zustände, die nur daran hingen, müssen anders sichtbar bleiben.
 * Nur Chromium kann den Modus emulieren.
 */
test.skip(({ browserName }) => browserName !== "chromium", "forced-colors nur in Chromium emulierbar");

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, { width: 1280 });
});

const style = (loc, prop, pseudo) => loc.evaluate((e, [p, ps]) => getComputedStyle(e, ps).getPropertyValue(p), [prop, pseudo]);

/** Pixel eines Element-Bilds, im Browser dekodiert: [[r,g,b], …] zeilenweise, dazu Breite/Höhe. */
const pixels = (page, png) =>
  page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const ctx = new OffscreenCanvas(img.width, img.height).getContext("2d");
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, img.width, img.height).data;
    return { w: img.width, h: img.height, data: [...d] };
  }, `data:image/png;base64,${png.toString("base64")}`);

const px = ({ w, data }, x, y) => data.slice((y * w + x) * 4, (y * w + x) * 4 + 3).join(",");

/** Anteil der Pixel links und rechts der Mitte, die nicht die Seitenfarbe haben (ohne Rand). */
async function inkHalves(page, loc) {
  const img = await pixels(page, await loc.screenshot());
  const canvas = px(img, 0, 0);
  let left = 0, right = 0;
  for (let y = 3; y < img.h - 3; y++)
    for (let x = 3; x < img.w - 3; x++) if (px(img, x, y) !== canvas) x < img.w / 2 ? left++ : right++;
  return { left, right };
}

test("Switch: Knopf sichtbar, an rechts und aus links", async ({ page }) => {
  const box = await fixture(
    page,
    '<label class="rh-switch"><input type="checkbox" role="switch" checked />A</label><label class="rh-switch"><input type="checkbox" role="switch" />B</label>',
  );
  const on = await inkHalves(page, box.locator("input").nth(0));
  const off = await inkHalves(page, box.locator("input").nth(1));
  expect(on.right, JSON.stringify(on)).toBeGreaterThan(on.left * 2 + 10);
  expect(off.left, JSON.stringify(off)).toBeGreaterThan(off.right * 2 + 10);
});

test("Mask-Icons bleiben sichtbar: in der Textfarbe gemalt", async ({ page }) => {
  const box = await fixture(
    page,
    `<p class="rh-field__error">Fehler</p>
     <div class="rh-banner" data-tone="error"><p>Banner</p></div>
     <a class="rh-card" href="#x">Karte</a>
     <details class="rh-details"><summary>Mehr</summary>x</details>
     <div class="rh-select"><select aria-label="s"><option>a</option></select></div>`,
  );
  for (const [sel, pseudo] of [
    [".rh-field__error", "::before"],
    [".rh-banner", "::before"],
    [".rh-card", "::after"],
    [".rh-details > summary", "::after"],
    [".rh-select", "::after"],
  ]) {
    const el = box.locator(sel);
    expect(await style(el, "background-color", pseudo), sel).toBe(await style(el, "color"));
  }
});

test("Pill behält einen Rand", async ({ page }) => {
  const box = await fixture(page, '<span class="rh-pill">Offen</span>');
  expect(await style(box.locator(".rh-pill"), "outline-style")).toBe("solid");
});

test("Tabs: aktiver Eintrag mit Strich in Highlight, nicht nur fett", async ({ page }) => {
  const active = page.locator('#tabs .rh-tabs a[aria-current="page"]');
  const other = page.locator("#tabs .rh-tabs a:not([aria-current])").first();
  expect(await style(active, "border-bottom-style")).toBe("solid");
  expect(await style(active, "border-bottom-color")).not.toBe(await style(other, "border-bottom-color"));
});

test("Segment: gewählte Option hebt sich farbig ab", async ({ page }) => {
  const top = async (loc) => {
    const img = await pixels(page, await loc.screenshot());
    return px(img, Math.floor(img.w / 2), 4); // Innenabstand über dem Text
  };
  const checked = page.locator("#segmented .rh-segmented label:has(input:checked)").first();
  const other = page.locator("#segmented .rh-segmented label:not(:has(input:checked))").first();
  expect(await top(checked)).not.toBe(await top(other));
});

test("Büro-Seitenleiste: nur die aktive Seite trägt den Strich", async ({ page }) => {
  const nav = page.locator('.rh-shell[data-variant="sidebar"] .rh-shell__nav').first();
  const other = nav.locator("a:not([aria-current])").first();
  const active = nav.locator('a[aria-current="page"]');
  expect(await style(other, "border-left-color")).toBe(await style(nav, "background-color"));
  expect(await style(active, "border-left-color")).not.toBe(await style(nav, "background-color"));
});

test("Gesperrte Felder, Auswahl und Select in GrayText", async ({ page }) => {
  const box = await fixture(
    page,
    `<input class="rh-input" aria-label="a" /><input class="rh-input" aria-label="b" value="R-0142" disabled />
     <div class="rh-select"><select aria-label="c" disabled><option>x</option></select></div>
     <label class="rh-choice"><input type="checkbox" disabled />Gesperrt</label>`,
  );
  const gray = await page.evaluate(() => {
    const d = Object.assign(document.createElement("div"), { style: "color: GrayText" });
    document.body.append(d);
    return getComputedStyle(d).color;
  });
  const off = box.locator("input:disabled.rh-input");
  expect(await style(off, "color")).toBe(gray);
  expect(await style(off, "border-top-color")).toBe(gray);
  expect(await style(off, "border-top-color")).not.toBe(await style(box.locator(".rh-input").first(), "border-top-color"));
  const select = box.locator("select");
  expect(await style(select, "color")).toBe(gray);
  expect(await style(select, "border-top-color")).toBe(gray);
  expect(await style(box.locator(".rh-choice"), "color")).toBe(gray);
});
