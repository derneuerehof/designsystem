import { test, expect } from "@playwright/test";
import { open } from "./helpers.mjs";

/** Ruft das Modul im Browser auf — dieselbe Instanz, die die Pattern-Library lädt. */
const sheet = (page, fn, ...args) =>
  page.evaluate(async ([fn, args]) => {
    const m = await import("/js/bottom-sheet.js");
    const [id, ...rest] = args;
    m[fn](document.getElementById(id), ...rest);
  }, [fn, args]);

const isOpen = (page, id) => page.locator(`#${id}`).evaluate((e) => !e.hidden && !e.hasAttribute("data-closing"));

test.describe("bottom-sheet", () => {
  test.beforeEach(async ({ page }) => {
    page.on("pageerror", (e) => { throw e; });
    await open(page);
  });

  test("öffnet: unter <body>, Fokus im ersten Feld", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    const a = page.locator("#demo-sheet-a");
    await expect(a).toBeVisible();
    expect(await a.evaluate((e) => e.parentElement === document.body)).toBe(true);
    await expect(page.locator("#demo-sheet-a-name")).toBeFocused();
  });

  test("nach dem Einblenden misst sich position: fixed am Fenster, nicht am Panel", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    const panel = page.locator("#demo-sheet-a .rh-sheet__panel");
    await panel.evaluate((p) => Promise.all(p.getAnimations().map((a) => a.finished)));
    // Ein Toast oder Popover aus dem Sheet heraus säße sonst mitten auf dem Panel (F59).
    const top = await panel.evaluate((p) => {
      const probe = Object.assign(document.createElement("div"), { style: "position: fixed; inset: 0 auto auto 0; inline-size: 1px; block-size: 1px" });
      p.append(probe);
      const y = probe.getBoundingClientRect().top;
      probe.remove();
      return y;
    });
    expect(top).toBe(0);
  });

  test("Fokus bleibt drin", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    // inert ersetzt die Tab-Falle (F38): hinter dem letzten Element geht der Fokus in die
    // Browser-Leiste (activeElement = <body>), wie bei showModal() — nie auf die Seite dahinter.
    let inside = 0;
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      const where = await page.evaluate(() =>
        document.getElementById("demo-sheet-a").contains(document.activeElement) ? "sheet" : document.activeElement === document.body ? "browser" : document.activeElement.outerHTML.slice(0, 80));
      expect(["sheet", "browser"]).toContain(where);
      if (where === "sheet") inside++;
    }
    expect(inside).toBeGreaterThan(0);
  });

  test("Toast bleibt bedienbar", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    await page.getByRole("button", { name: "Entwurf merken" }).click();
    await page.locator("#demo-toast-undo").click();
    expect(await page.evaluate(() => window.demoUndo)).toBe(1);
    // Einen gemerkten Entwurf zurückzunehmen verwirft ihn — „Wiederhergestellt.“ wäre falsch.
    await expect(page.locator('#demo-toast [role="status"]')).toHaveText("Entwurf verworfen.");
  });

  test("Escape schließt nur das obere", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    const inner = page.getByRole("button", { name: "Quartier wählen" });
    await inner.click();
    await expect(page.locator("#demo-sheet-b")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#demo-sheet-b")).toBeHidden();
    await expect(page.locator("#demo-sheet-a")).toBeVisible();
    await expect(inner).toBeFocused();
  });

  test("Scrim schließt, außer bei data-dismiss=explicit", async ({ page }) => {
    const reasons = () => page.evaluate(() => window.sheetReasons);
    await page.evaluate(() => {
      window.sheetReasons = [];
      document.addEventListener("rh-sheet-close", (e) => window.sheetReasons.push(e.detail.reason));
    });
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    await page.mouse.click(5, 5);
    await expect.poll(() => isOpen(page, "demo-sheet-a")).toBe(false);
    expect(await reasons()).toEqual(["scrim"]);
    await page.locator("#demo-sheet-a").evaluate((e) => (e.dataset.dismiss = "explicit"));
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    await page.mouse.click(5, 5);
    expect(await isOpen(page, "demo-sheet-a")).toBe(true);
  });

  test("Scroll-Sperre mit Wiederherstellung", async ({ page }) => {
    await page.evaluate(() => (document.body.style.overflow = "clip"));
    await sheet(page, "openSheet", "demo-sheet-a");
    await sheet(page, "openSheet", "demo-sheet-b");
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await sheet(page, "closeSheet", "demo-sheet-b");
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await sheet(page, "closeSheet", "demo-sheet-a");
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("clip");
  });

  test("Ereignis erreicht document mit reason", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    // Erst lauschen (abgewartet), dann drücken — sonst kann Escape vor dem Listener ankommen.
    await page.evaluate(() => document.addEventListener("rh-sheet-close", (e) => (window.lastReason = e.detail.reason), { once: true }));
    await page.keyboard.press("Escape");
    await expect.poll(() => page.evaluate(() => window.lastReason)).toBe("escape");
  });

  test("kein Umhängen, wenn schon unter <body>", async ({ page }) => {
    const before = await page.evaluate(() => {
      const s = document.getElementById("demo-sheet-a");
      document.body.insertBefore(s, document.body.firstChild);
      window.keep = s;
      return [...document.body.children].indexOf(s);
    });
    await sheet(page, "openSheet", "demo-sheet-a");
    expect(await page.evaluate(() => [window.keep === document.getElementById("demo-sheet-a"), [...document.body.children].indexOf(window.keep)])).toEqual([true, before]);
  });

  test("Auslöser entfernt: kein Fehler, Fokus auf <body>", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    await page.getByRole("button", { name: "Sheet öffnen" }).evaluate((b) => b.remove());
    await sheet(page, "closeSheet", "demo-sheet-a");
    await expect(page.locator("#demo-sheet-a")).toBeHidden();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test("reduzierte Bewegung: binnen 500 ms verborgen", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await sheet(page, "openSheet", "demo-sheet-a");
    await sheet(page, "closeSheet", "demo-sheet-a");
    await expect(page.locator("#demo-sheet-a")).toBeHidden({ timeout: 500 });
  });

  test("doppelt öffnen zählt einfach", async ({ page }) => {
    await sheet(page, "openSheet", "demo-sheet-a");
    await sheet(page, "openSheet", "demo-sheet-a");
    await sheet(page, "closeSheet", "demo-sheet-a");
    await expect(page.locator("#demo-sheet-a")).toBeHidden(); // während des Ausgangs ist das Sheet selbst inert
    expect(await page.evaluate(() => [document.body.style.overflow, document.querySelectorAll("[inert]").length])).toEqual(["", 0]);
  });
});

test.describe("bottom-sheet mit anderen Ebenen", () => {
  test.beforeEach(async ({ page }) => {
    page.on("pageerror", (e) => { throw e; });
    await open(page);
  });

  test("Dialog über dem Sheet ist bedienbar, Escape schließt nur den Dialog", async ({ page }) => {
    await page.evaluate(() => {
      const d = Object.assign(document.createElement("dialog"), { id: "ueber", innerHTML: '<button type="button" id="ueber-ok">OK</button>' });
      document.body.append(d);
      d.querySelector("button").onclick = () => (window.okClicks = (window.okClicks ?? 0) + 1);
    });
    await page.getByRole("button", { name: "Sheet öffnen" }).click();
    await page.evaluate(() => document.getElementById("ueber").showModal());
    await page.locator("#ueber-ok").click();
    expect(await page.evaluate(() => window.okClicks)).toBe(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("#ueber")).not.toHaveAttribute("open", "");
    expect(await isOpen(page, "demo-sheet-a")).toBe(true);
  });

  test("schließt auch, wenn darin eine Endlos-Animation läuft", async ({ page }) => {
    await sheet(page, "openSheet", "demo-sheet-a");
    await page.locator("#demo-sheet-a-save").evaluate((b) => b.setAttribute("aria-busy", "true"));
    await sheet(page, "closeSheet", "demo-sheet-a");
    await expect(page.locator("#demo-sheet-a")).toBeHidden({ timeout: 1500 });
  });

  test("Scrim zeigt den Zeiger, außer bei data-dismiss=explicit (iOS synthetisiert sonst keinen Klick)", async ({ page }) => {
    await sheet(page, "openSheet", "demo-sheet-a");
    await expect(page.locator("#demo-sheet-a .rh-sheet__scrim")).toHaveCSS("cursor", "pointer");
    await page.locator("#demo-sheet-a").evaluate((e) => (e.dataset.dismiss = "explicit"));
    await expect(page.locator("#demo-sheet-a .rh-sheet__scrim")).toHaveCSS("cursor", "auto");
  });
});
