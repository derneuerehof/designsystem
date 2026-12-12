import { test, expect } from "@playwright/test";
import { expectColor, fixture, open } from "./helpers.mjs";

test("Fraunces geladen, keine fremden Hosts", async ({ page }) => {
  const hosts = new Set();
  page.on("request", (r) => hosts.add(new URL(r.url()).hostname));
  await open(page);
  expect(await page.evaluate(() => document.fonts.check("16px Fraunces"))).toBe(true);
  expect(await page.evaluate(() => [...document.fonts].some((f) => f.family.includes("Fraunces") && f.status === "loaded"))).toBe(true);
  expect([...hosts]).toEqual(["localhost"]);
});

test("Grundschrift folgt dem Browser", async ({ page }) => {
  await open(page);
  const size = () => page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  expect(await size()).toBe("16px");
  await page.addStyleTag({ content: "html { font-size: 125% }" });
  expect(await size()).toBe("20px");
});

test("Überschriften h1–h3", async ({ page }) => {
  await open(page);
  const box = await fixture(page, "<h1>Eins</h1><h2>Zwei</h2><h3>Drei</h3>");
  for (const [tag, px] of [["h1", "34px"], ["h2", "26px"], ["h3", "20px"]]) {
    const h = box.locator(tag);
    await expect(h).toHaveCSS("font-size", px);
    await expect(h).toHaveCSS("text-wrap", /balance/);
  }
});

test("Fließtext-Links unterstrichen, in brand-strong", async ({ page }) => {
  await open(page);
  const box = await fixture(page, '<p>Mehr dazu <a href="#x">hier</a>.</p>');
  const link = box.locator("a");
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  await expectColor(link, "color", "--color-brand-strong");
});

test("Link-Hover überschreibt keine Klasse", async ({ page }) => {
  await open(page);
  await page.addStyleTag({ content: ".rh-test { color: rgb(1, 2, 3); }" });
  const box = await fixture(page, '<a class="rh-test" href="#x">Knopf</a>');
  const link = box.locator("a");
  await link.hover();
  await expect(link).toHaveCSS("color", "rgb(1, 2, 3)");
});

test("Farbvergleich der Tests versteht OKLCH-Tokens", async ({ page }) => {
  await open(page);
  // Browser melden OKLCH-Werte als „oklch(…)“ — ein Textvergleich mit rgb() schlüge fehl.
  await page.addStyleTag({ content: ":root { --test-oklch: oklch(0.55 0.12 35); }" });
  const box = await fixture(page, '<span style="color: var(--test-oklch)">x</span>');
  await expectColor(box.locator("span"), "color", "--test-oklch");
});
