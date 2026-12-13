import { test, expect } from "@playwright/test";
import { DENSITIES, fixture, open } from "./helpers.mjs";

/** Tippbare Elemente kleiner als 44 × 44 px. Elemente in einem Label zählen über ihr Label (F35). */
const smallTargets = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('button, [role="switch"], summary, a[class], label:has(input)')]
      .filter((el) => el.checkVisibility())
      .filter((el) => !(el.tagName !== "LABEL" && el.closest("label")))
      .filter((el) => !el.matches(":where(p, li, td) a:not([class])"))
      .map((el) => [el, el.getBoundingClientRect()])
      .filter(([, r]) => r.width < 43.5 || r.height < 43.5)
      .map(([el, r]) => `${el.outerHTML.slice(0, 80)} → ${Math.round(r.width)}×${Math.round(r.height)}`),
  );

const inputSizes = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('input:not([type="checkbox"], [type="radio"]), textarea, select')]
      .filter((el) => el.checkVisibility())
      .map((el) => [el.outerHTML.slice(0, 60), parseFloat(getComputedStyle(el).fontSize)]),
  );

for (const density of DENSITIES) {
  test(`Tippflächen ≥ 44 × 44 (${density || "standard"})`, async ({ page }) => {
    await open(page, { density });
    expect(await smallTargets(page)).toEqual([]);
  });
}

test("Eingaben ≥ 16 px, mit 125 % ≥ 20 px", async ({ page }) => {
  await open(page);
  expect((await inputSizes(page)).filter(([, px]) => px < 16)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 125% }" });
  expect((await inputSizes(page)).filter(([, px]) => px < 20)).toEqual([]);
});

test("125 % ohne horizontalen Überlauf", async ({ page }) => {
  await open(page, { width: 390 });
  await page.addStyleTag({ content: "html { font-size: 125% }" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

/** Tabs, Segmente und Navigationseinträge, deren Text über den eigenen Rand läuft. */
const overflowingLabels = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".rh-tabs > a, .rh-segmented > label, .rh-shell__nav a")]
      .filter((el) => el.checkVisibility() && el.scrollWidth > el.clientWidth + 1)
      .map((el) => `${el.textContent.trim()} ${el.scrollWidth}>${el.clientWidth}`),
  );

for (const [width, size] of [[390, "125%"], [390, "200%"], [320, "100%"]]) {
  test(`Navigationsbeschriftungen überlappen nicht (${width} px, ${size})`, async ({ page }) => {
    await open(page, { width });
    await page.addStyleTag({ content: `html { font-size: ${size} }` });
    expect(await overflowingLabels(page)).toEqual([]);
  });
}

test("200 % ohne horizontalen Überlauf, auch ohne Silbentrennung", async ({ page }) => {
  await open(page, { width: 390 });
  // Ohne Trenn-Wörterbuch (z. B. Linux-WebKit) dürfen lange Wörter nichts aufschieben.
  await page.addStyleTag({ content: "html { font-size: 200% } * { hyphens: manual !important; }" });
  expect(await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])).toEqual([390, 390]);
});

test("nur die Büro-Navigation scrollt waagerecht und zeigt Rand-Schatten", async ({ page }) => {
  await open(page, { width: 390 });
  const css = await page.evaluate(() =>
    [".rh-tabs", ".rh-segmented", '.rh-shell[data-variant="sidebar"] .rh-shell__nav'].map((sel) => {
      const s = getComputedStyle(document.querySelector(sel));
      return [s.overflowX, s.backgroundAttachment];
    }),
  );
  expect(css[0][0]).toBe("visible");
  expect(css[1][0]).toBe("visible");
  expect(css[2][1]).toMatch(/local.*scroll|scroll.*local/);
});

for (const [width, size] of [[390, "200%"], [320, "200%"]]) {
  test(`Tabs und Segmente: alle Einträge sichtbar, nichts scrollt (${width} px, ${size})`, async ({ page }) => {
    await open(page, { width });
    await page.addStyleTag({ content: `html { font-size: ${size} } * { hyphens: manual !important; }` });
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll(".rh-tabs > a, .rh-segmented > label")]
        .filter((el) => el.checkVisibility())
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const box = el.parentElement.getBoundingClientRect();
          return r.left < box.left - 1 || r.right > box.right + 1 || r.right > innerWidth;
        })
        .map((el) => el.textContent.trim()),
    );
    expect(hidden).toEqual([]);
  });
}

test("Segment-Umschalter: schmal untereinander in voller Breite, breit in einer Reihe", async ({ page }) => {
  const layout = () =>
    page.locator("#segmented .rh-segmented").first().evaluate((f) => {
      const ls = [...f.querySelectorAll("label")].map((l) => l.getBoundingClientRect());
      return { lefts: new Set(ls.map((r) => Math.round(r.left))).size, tops: new Set(ls.map((r) => Math.round(r.top))).size, n: ls.length, full: Math.abs(ls[0].width - (f.clientWidth - parseFloat(getComputedStyle(f).paddingLeft) * 2)) < 1 };
    });
  await open(page, { width: 390 });
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  const narrow = await layout();
  expect(narrow).toMatchObject({ lefts: 1, tops: narrow.n, full: true });
  await open(page, { width: 1280 });
  const wide = await layout();
  expect(wide).toMatchObject({ tops: 1, lefts: wide.n });
});

test("Segment-Umschalter: zu lange Optionen über 18rem brechen um statt überzulaufen", async ({ page }) => {
  await open(page, { width: 1280 });
  const box = await fixture(
    page,
    `<div style="inline-size: 20rem"><fieldset class="rh-segmented"><legend class="rh-visually-hidden">x</legend>
      <label><input type="radio" name="lang" checked />Alle Wünsche</label><label><input type="radio" name="lang" />Nur offene</label><label><input type="radio" name="lang" />Erledigte</label>
    </fieldset></div>`,
  );
  const out = await box.locator("fieldset").evaluate((f) => {
    const b = f.getBoundingClientRect();
    return [...f.querySelectorAll("label")].filter((l) => l.getBoundingClientRect().right > b.right + 1).length;
  });
  expect(out).toBe(0);
});
