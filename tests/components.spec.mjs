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


test.describe("formular", () => {
  const FIELD = `
    <div class="rh-field">
      <label class="rh-field__label" for="f-name">Name</label>
      <input class="rh-input" id="f-name" aria-describedby="f-name-hint" />
      <p class="rh-field__hint" id="f-name-hint">So, wie er auf dem Klingelschild steht.</p>
    </div>
    <div class="rh-field">
      <label class="rh-field__label" for="f-tel">Telefon</label>
      <input class="rh-input" id="f-tel" aria-invalid="true" aria-describedby="f-tel-error" />
      <p class="rh-field__error" id="f-tel-error">Bitte eine Nummer mit Vorwahl eingeben.</p>
    </div>
    <div class="rh-field">
      <label class="rh-field__label" for="f-aus">Gesperrt</label>
      <input class="rh-input" id="f-aus" disabled />
    </div>`;

  test("Feldrand und Fehler", async ({ page }) => {
    await open(page);
    const box = await fixture(page, FIELD);
    await expect(box.locator("#f-name")).toHaveCSS("border-top-color", await rgb(page, "--color-border-control"));
    await expect(box.locator("#f-tel")).toHaveCSS("border-top-color", await rgb(page, "--color-error"));
    const error = box.locator(".rh-field__error");
    await expect(error).toHaveCSS("font-size", "14px");
    await expect(error).toHaveCSS("color", await rgb(page, "--color-error-strong"));
    expect(await error.evaluate((e) => getComputedStyle(e, "::before").maskImage)).not.toBe("none");
  });

  for (const density of ["", "compact", "kiosk"]) {
    test(`Feld, Select und Button bündig (${density || "standard"})`, async ({ page }) => {
      await open(page, { density });
      const box = await fixture(
        page,
        `<input class="rh-input" aria-label="a" /><div class="rh-select"><select aria-label="b"><option>Eins</option></select></div><button class="rh-button">Los</button>`,
      );
      const heights = await Promise.all(
        [".rh-input", ".rh-select select", ".rh-button"].map((s) => box.locator(s).evaluate((e) => e.offsetHeight)),
      );
      expect(new Set(heights).size, heights.join(" / ")).toBe(1);
    });
  }

  test("Select-Pfeil ohne Hex", async ({ page }) => {
    await open(page);
    const box = await fixture(page, `<div class="rh-select"><select aria-label="x"><option>Eins</option></select></div>`);
    const arrow = await box.locator(".rh-select").evaluate((e) => {
      const s = getComputedStyle(e, "::after");
      return { mask: s.maskImage || s.webkitMaskImage, bg: s.backgroundColor };
    });
    expect(arrow.mask).toContain("chevron-down.svg");
    expect(arrow.bg).toBe(await rgb(page, "--color-text-muted"));
  });

  test("Auswahl: Klick auf den Text wählt das Radio", async ({ page }) => {
    await open(page);
    const box = await fixture(
      page,
      `<fieldset><legend>Priorität</legend>
        <label class="rh-choice"><input type="radio" name="p" value="1" /><span class="rh-choice__label">Erste Wahl</span></label>
        <label class="rh-choice" data-variant="card"><input type="radio" name="p" value="2" /><span class="rh-choice__label">Zweite Wahl</span></label>
      </fieldset>`,
    );
    await box.getByText("Zweite Wahl").click();
    await expect(box.locator('input[value="2"]')).toBeChecked();
    expect(await box.locator(".rh-choice").nth(1).evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  });

  test("Switch schaltet per Leertaste", async ({ page }) => {
    await open(page);
    const box = await fixture(
      page,
      `<label class="rh-switch"><input type="checkbox" role="switch" /><span>Erinnerungen per Mail</span></label>`,
    );
    const input = box.locator("input");
    await input.focus();
    await page.keyboard.press("Space");
    await expect(input).toBeChecked();
  });

  test("gesperrt über Tokens", async ({ page }) => {
    await open(page);
    const box = await fixture(page, FIELD);
    await expect(box.locator("#f-aus")).toHaveCSS("background-color", await rgb(page, "--color-surface-muted"));
    await expect(box.locator("#f-aus")).toHaveCSS("opacity", "1");
  });
});
