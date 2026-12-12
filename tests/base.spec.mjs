import { test, expect } from "@playwright/test";
import { open, tokenColor } from "./helpers.mjs";

/** Hängt ein Stück HTML an <main> und gibt seinen Locator zurück. */
async function fixture(page, html) {
  await page.evaluate((h) => {
    const box = Object.assign(document.createElement("div"), { id: "fixture", innerHTML: h });
    document.querySelector("main").append(box);
  }, html);
  return page.locator("#fixture");
}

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
  const [r, g, b] = await tokenColor(page, "--color-brand-strong");
  await expect(link).toHaveCSS("color", `rgb(${r}, ${g}, ${b})`);
});

test("Link-Hover überschreibt keine Klasse", async ({ page }) => {
  await open(page);
  await page.addStyleTag({ content: ".rh-test { color: rgb(1, 2, 3); }" });
  const box = await fixture(page, '<a class="rh-test" href="#x">Knopf</a>');
  const link = box.locator("a");
  await link.hover();
  await expect(link).toHaveCSS("color", "rgb(1, 2, 3)");
});
