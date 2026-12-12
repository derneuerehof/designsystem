import { test, expect } from "@playwright/test";
import { LONG, expectNoOverflow, fixture, open, rgb } from "./helpers.mjs";

test.describe("button", () => {
  const sizes = (page) =>
    fixture(
      page,
      ["sm", "md", "lg"].map((s) => `<button class="rh-button" data-size="${s}">${s}</button>`).join(""),
    );

  for (const [density, expected] of [
    ["", ["44px", "48px", "56px"]],
    ["compact", ["44px", "44px", "52px"]],
    ["kiosk", ["44px", "56px", "64px"]],
  ]) {
    test(`Höhen sm/md/lg (${density || "standard"})`, async ({ page }) => {
      await open(page, { density });
      const box = await sizes(page);
      for (const [i, px] of expected.entries()) await expect(box.locator("button").nth(i)).toHaveCSS("min-height", px);
    });
  }

  for (const tag of ["button", "a"]) {
    test(`Primär-Hover (${tag})`, async ({ page }) => {
      await open(page);
      const attrs = tag === "a" ? 'href="#x"' : 'type="button"';
      const box = await fixture(page, `<${tag} class="rh-button" ${attrs}>Speichern</${tag}>`);
      const el = box.locator(".rh-button");
      await expect(el).toHaveCSS("background-color", await rgb(page, "--color-brand-solid"));
      await el.hover();
      await expect(el).toHaveCSS("background-color", await rgb(page, "--color-brand-strong"));
      await expect(el).toHaveCSS("color", await rgb(page, "--color-on-solid"));
    });
  }

  test("Danger", async ({ page }) => {
    await open(page);
    const box = await fixture(
      page,
      '<button class="rh-button" data-tone="danger">Löschen</button>' +
        '<button class="rh-button" data-variant="secondary" data-tone="danger">Löschen</button>',
    );
    await expect(box.locator("button").first()).toHaveCSS("background-color", await rgb(page, "--color-error-solid"));
    await expect(box.locator("button").nth(1)).toHaveCSS("border-top-color", await rgb(page, "--color-error"));
  });

  test("aria-busy", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<button class="rh-button" aria-busy="true">Speichert …</button>');
    const el = box.locator("button");
    await expect(el).toHaveCSS("pointer-events", "none");
    expect(await el.evaluate((b) => getComputedStyle(b, "::before").animationName)).not.toBe("none");
  });

  test("gesperrt über Tokens, nicht Deckkraft", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<button class="rh-button" disabled>Senden</button>');
    const el = box.locator("button");
    await expect(el).toHaveCSS("background-color", await rgb(page, "--color-surface-muted"));
    await expect(el).toHaveCSS("color", await rgb(page, "--color-text-muted"));
    await expect(el).toHaveCSS("opacity", "1");
  });

  test("kein Überlauf bei langen Wörtern", async ({ page }) => {
    await open(page);
    await expectNoOverflow(page, `<button class="rh-button">${LONG}</button>`, "button");
  });
});

