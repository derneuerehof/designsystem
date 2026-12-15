import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { expectColor, fixture, open } from "./helpers.mjs";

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
    await expectColor(box.locator(".rh-skeleton"), "background-color", "--color-skeleton");
  });
});

test.describe("dialog", () => {
  /** Öffnet per Tastatur, damit der Auslöser in jedem Browser den Fokus hat. */
  async function openVia(page, name) {
    const trigger = page.getByRole("button", { name });
    await trigger.focus();
    await page.keyboard.press("Enter");
    return trigger;
  }

  test("öffnet modal, Escape schließt, Fokus kehrt zurück", async ({ page }) => {
    await open(page);
    const trigger = await openVia(page, "Bestätigung öffnen");
    const dialog = page.locator("#demo-dialog");
    await expect(dialog).toHaveAttribute("open", "");
    expect(await dialog.evaluate((d) => d.matches(":modal"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).not.toHaveAttribute("open", "");
    await expect(trigger).toBeFocused();
  });

  test("Scroll-Sperre per :has(), solange offen", async ({ page }) => {
    await open(page);
    const overflow = () => page.evaluate(() => getComputedStyle(document.documentElement).overflow);
    await openVia(page, "Bestätigung öffnen");
    expect(await overflow()).toBe("hidden");
    await page.keyboard.press("Escape");
    await expect.poll(overflow).not.toBe("hidden");
  });

  test("closedby: any schließt per Klick daneben, closerequest nicht", async ({ page }) => {
    await open(page);
    test.skip(!(await page.evaluate(() => "closedBy" in HTMLDialogElement.prototype)), "Browser kennt closedby nicht");
    await openVia(page, "Bestätigung öffnen");
    await page.mouse.click(5, 5);
    await expect(page.locator("#demo-dialog")).not.toHaveAttribute("open", "");
    await openVia(page, "Details bearbeiten");
    await page.mouse.click(5, 5);
    await expect(page.locator("#demo-side")).toHaveAttribute("open", "");
  });

  test("SidePanel rechts angedockt, höchstens 28rem breit", async ({ page }) => {
    await open(page, { width: 1280 });
    await openVia(page, "Details bearbeiten");
    const side = page.locator("#demo-side");
    // Erst nach dem Einblenden messen (es schiebt sich 2rem von rechts herein).
    await expect.poll(async () => { const b = await side.boundingBox(); return Math.round(b.x + b.width); }).toBe(1280);
    // WebKit liefert Bruchteile (448.00006); halbes Pixel Spielraum.
    expect((await side.boundingBox()).width).toBeLessThanOrEqual(28 * 16 + 0.5);
  });

  test("destruktive Bestätigung: Danger-Knopf mit Verb", async ({ page }) => {
    await open(page);
    await openVia(page, "Löschen bestätigen");
    const primary = page.locator("#demo-dialog-danger .rh-dialog__footer .rh-button").last();
    await expect(primary).toHaveAttribute("data-tone", "danger");
    await expect(primary).toHaveText("Wunsch löschen");
  });
});

test.describe("toast-zeitgeber", () => {
  test("zweiter Aufruf läuft die volle Zeit ab dem zweiten", async ({ page }) => {
    page.on("pageerror", (e) => { throw e; });
    await page.clock.install();
    await open(page);
    const toast = page.locator("#demo-toast");
    const openNow = () => toast.evaluate((t) => t.matches(":popover-open"));
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    await page.clock.runFor(4000);
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    await page.clock.runFor(9500);
    expect(await openNow()).toBe(true);
    await page.clock.runFor(1000);
    expect(await openNow()).toBe(false);
  });

  test("mit „Rückgängig“ mindestens 10 s, ohne 6 s (auf Touch gibt es kein Pausieren)", async ({ page }) => {
    await page.clock.install();
    await open(page);
    const toast = page.locator("#demo-toast");
    const openNow = () => toast.evaluate((t) => t.matches(":popover-open"));
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    await page.clock.runFor(9500);
    expect(await openNow()).toBe(true);
    await page.clock.runFor(1000);
    expect(await openNow()).toBe(false);
    // Ohne Handlung: Knopf entfernen, dann gelten 6 s.
    await page.evaluate(() => {
      document.getElementById("demo-toast-undo").remove();
      showToast(document.getElementById("demo-toast"), "Gespeichert.");
    });
    await page.clock.runFor(5500);
    expect(await openNow()).toBe(true);
    await page.clock.runFor(1000);
    expect(await openNow()).toBe(false);
  });

  test("Fokus verlassen, während die Maus darüber ist, schließt nicht", async ({ page }) => {
    await page.clock.install();
    await open(page);
    await page.getByRole("button", { name: "Toast zeigen" }).click();
    const toast = page.locator("#demo-toast");
    await toast.hover();
    await page.locator("#demo-toast-close").focus();
    await page.evaluate(() => document.activeElement.blur());
    await page.clock.runFor(8000);
    expect(await toast.evaluate((t) => t.matches(":popover-open"))).toBe(true);
  });
});

test.describe("dialog-layout", () => {
  test("langer Inhalt: Körper scrollt, Fuß bleibt im Bild", async ({ page }) => {
    await open(page, { width: 1280 });
    await page.locator("#demo-side .rh-dialog__body").evaluate((b) => b.insertAdjacentHTML("beforeend", "<p>Zeile</p>".repeat(80)));
    await page.getByRole("button", { name: "Details bearbeiten" }).click();
    const body = page.locator("#demo-side .rh-dialog__body");
    expect(await body.evaluate((b) => b.scrollHeight > b.clientHeight)).toBe(true);
    const footer = await page.locator("#demo-side .rh-dialog__footer").boundingBox();
    expect(footer.y + footer.height).toBeLessThanOrEqual(page.viewportSize().height);
  });
});
