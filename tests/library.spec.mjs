import { test, expect } from "@playwright/test";
import { SECTIONS, open } from "./helpers.mjs";

// Befunde aus Critique/Audit v0.2.0 zur Pattern-Library als Werkzeug.

test("F11: Theme-Wechsel ohne Neuladen, Scroll-Position bleibt", async ({ page }) => {
  await open(page, { width: 1280 });
  await page.evaluate(() => { window.plMarker = 1; scrollTo(0, 1500); });
  await page.locator('.pl-switch select[name="theme"]').selectOption("office");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "office");
  expect(page.url()).toContain("theme=office");
  expect(await page.evaluate(() => [window.plMarker, Math.round(scrollY)])).toEqual([1, 1500]);
  await page.locator('.pl-switch select[name="theme"]').selectOption("");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);
});

test("F5: Kontrast gegen das Zielpaar, nicht pauschal gegen surface", async ({ page }) => {
  await open(page);
  const swatch = async (token) => {
    const text = await page.locator(`.pl-swatch[data-token="${token}"]`).innerText();
    return [parseFloat(text.match(/([\d.]+):1/)[1]), text];
  };
  const [onSolid, onSolidText] = await swatch("--color-on-solid");
  expect(onSolidText).toContain("--color-brand-solid");
  expect(onSolid).toBeGreaterThanOrEqual(4.5);
  const [accent, accentText] = await swatch("--color-inverse-accent");
  expect(accentText).toContain("--color-inverse-surface");
  expect(accent).toBeGreaterThanOrEqual(3);
  const [strong, strongText] = await swatch("--color-error-strong");
  expect(strongText).toContain("--color-error-soft");
  expect(strong).toBeGreaterThanOrEqual(4.5);
});

test("F5: Ziel neben dem Wert — Rand ohne Anforderung, Skeleton gegen 1,3", async ({ page }) => {
  await open(page);
  const text = (token) => page.locator(`.pl-swatch[data-token="${token}"]`).innerText();
  expect(await text("--color-border")).toContain("ohne Anforderung");
  expect(await text("--color-skeleton")).toContain("Ziel 1.3 ✓");
  expect(await text("--color-text")).toContain("Ziel 4.5 ✓");
  expect(await text("--color-border-control")).toContain("Ziel 3 ✓");
  expect(await page.locator(".pl-swatch", { hasText: "✗" }).count()).toBe(0);
});

test("F27: Seitenkopf trägt die Wortmarke als Seitentitel", async ({ page }) => {
  await open(page);
  const h1 = page.locator("h1");
  await expect(h1).toHaveClass(/rh-wordmark/);
  await expect(h1.locator(".rh-wordmark__app")).toHaveText("Designsystem");
  await expect(page.getByRole("heading", { level: 1, name: "Neuer Re:hof Designsystem" })).toBeVisible();
});

test("F4: Snippets sind lauffähig — keine Library-Verdrahtung, JS daneben", async ({ page }) => {
  await open(page);
  expect(await page.locator("[data-open], [data-sheet]").count()).toBe(0);
  const js = (id) => page.locator(`#${id} pre[data-lang="js"]`).innerText();
  expect(await js("dialog")).toContain("showModal()");
  expect(await js("bottom-sheet")).toContain("openSheet(");
  expect(await js("toast")).toContain("showPopover()");
  expect(await page.locator('#toast pre[data-lang="html"]').innerText()).toContain('class="rh-toast"');
});

test("F1: Inhaltsverzeichnis führt zu jedem Abschnitt, jede Überschrift hat einen Anker", async ({ page }) => {
  await open(page, { width: 1280 });
  const toc = page.getByRole("navigation", { name: "Inhalt" });
  const ids = await page.locator(".pl-main > section[id]").evaluateAll((s) => s.map((e) => e.id));
  expect(ids).toEqual(expect.arrayContaining(SECTIONS));
  for (const id of ids) {
    await expect(toc.locator(`a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id} h2 a[href="#${id}"]`)).toHaveCount(1);
  }
});

test("F1: am Handy ist das Inhaltsverzeichnis eingeklappt, am Desktop offen", async ({ page }) => {
  await open(page, { width: 390 });
  await expect(page.locator(".pl-toc details")).not.toHaveAttribute("open", /.*/);
  await open(page, { width: 1280 });
  await expect(page.locator(".pl-toc details")).toHaveAttribute("open", "");
});

test("F12: Vergleichsfeld zeigt Hof standard, Büro compact und Hof kiosk nebeneinander", async ({ page }) => {
  await open(page, { width: 1280 });
  const frames = page.locator("#vergleich iframe");
  await expect(frames).toHaveCount(3);
  const combos = [];
  for (let i = 0; i < 3; i++) {
    const frame = page.frameLocator("#vergleich iframe").nth(i);
    await expect(frame.locator(".rh-table")).toBeVisible();
    combos.push(await frame.locator("html").evaluate((h) => `${h.dataset.theme ?? "hof"}/${h.dataset.density ?? "standard"}`));
  }
  expect(combos).toEqual(["hof/standard", "office/compact", "hof/kiosk"]);
});

test("F31: Vorführrahmen ohne eigene Fläche — Komponenten stehen auf der Seite", async ({ page }) => {
  await open(page);
  await expect(page.locator(".pl-demo").first()).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});
