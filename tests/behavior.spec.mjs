import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fixture, open, rgb } from "./helpers.mjs";

test.describe("toast", () => {
  test("erscheint als manuelles Popover mit Text in der Live-Region", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    const toast = page.locator("#demo-toast");
    await expect(toast).toHaveJSProperty("popover", "manual");
    await expect.poll(() => toast.evaluate((t) => t.matches(":popover-open"))).toBe(true);
    await expect(toast.locator('[role="status"]')).toHaveText("Wunsch gelöscht.");
  });

  test("schließt nach 6 s von selbst", async ({ page }) => {
    await page.clock.install();
    await open(page);
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    const toast = page.locator("#demo-toast");
    await page.clock.runFor(6100);
    await expect.poll(() => toast.evaluate((t) => t.matches(":popover-open"))).toBe(false);
  });

  test("pausiert bei Hover", async ({ page }) => {
    await page.clock.install();
    await open(page);
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    const toast = page.locator("#demo-toast");
    await toast.hover();
    await page.clock.runFor(8000);
    expect(await toast.evaluate((t) => t.matches(":popover-open"))).toBe(true);
  });

  test("kennt keinen Fehlerton", () => {
    expect(readFileSync(new URL("../components/toast.css", import.meta.url), "utf8")).not.toContain('data-tone="error"');
  });
});

test.describe("ladeanzeigen", () => {
  test("Spinner bei reduzierter Bewegung: Puls statt Drehung, Text sichtbar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const box = await fixture(page, '<span class="rh-spinner" role="status">Wird geladen …</span>');
    const spinner = box.locator(".rh-spinner");
    expect(await spinner.evaluate((e) => getComputedStyle(e, "::before").animationName)).toBe("rh-spinner-pulse");
    await expect(spinner).toBeVisible();
    await expect(spinner).toHaveText("Wird geladen …");
  });

  test("Spinner dreht sich normalerweise", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<span class="rh-spinner" role="status">Wird geladen …</span>');
    expect(await box.locator(".rh-spinner").evaluate((e) => getComputedStyle(e, "::before").animationName)).toBe("rh-spin");
  });

  test("Skeleton in --color-skeleton", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<span class="rh-skeleton" aria-hidden="true"></span>');
    await expect(box.locator(".rh-skeleton")).toHaveCSS("background-color", await rgb(page, "--color-skeleton"));
  });
});
