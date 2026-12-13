// Geöffnete Overlays: axe, ARIA-Snapshot, Schließen-Knöpfe ≥ 44 × 44 (F35) und Vergleichsbilder.
// Die anderen Specs sehen Dialog, SidePanel, Sheet und Toast nur geschlossen.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { VISUAL_COMBOS, comboName, open } from "./helpers.mjs";

const OVERLAYS = [
  { name: "dialog", button: "Bestätigung öffnen", el: "#demo-dialog", close: ".rh-dialog__close", width: 390 },
  { name: "sidepanel", button: "Details bearbeiten", el: "#demo-side", close: ".rh-dialog__close", width: 1280 },
  { name: "sheet", button: "Sheet öffnen", el: "#demo-sheet-a", close: ".rh-sheet__close:not(.rh-button)", width: 390 },
  { name: "toast", button: "Toast zeigen", el: "#demo-toast", close: ".rh-toast__close", width: 390 },
];

async function show(page, o, combo = {}) {
  await open(page, { ...combo, width: o.width });
  await page.getByRole("button", { name: o.button }).click();
  await expect(page.locator(o.el)).toBeVisible();
  if (o.name === "toast") await expect(page.locator(`${o.el} [role="status"]`)).not.toBeEmpty();
  // Erst nach dem Einblenden messen — halb durchsichtig ergäbe falsche Kontraste.
  await page.locator(o.el).evaluate((e) =>
    Promise.all(e.getAnimations({ subtree: true }).filter((a) => a.effect.getComputedTiming().endTime !== Infinity).map((a) => a.finished)));
}

for (const o of OVERLAYS) {
  test(`${o.name} offen: axe ohne Verstöße`, async ({ page }) => {
    await show(page, o);
    const { violations } = await new AxeBuilder({ page }).include(o.el).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });

  test(`@aria ${o.name} offen`, async ({ page }) => {
    await show(page, o);
    await expect(page.locator(o.el)).toMatchAriaSnapshot({ name: `offen-${o.name}.aria.yml` });
  });

  test(`${o.name} offen: Schließen-Knopf ≥ 44 × 44`, async ({ page }) => {
    await show(page, o);
    const box = await page.locator(`${o.el} ${o.close}`).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  for (const combo of VISUAL_COMBOS) {
    test(`@visual ${o.name} offen ${comboName(combo)}`, async ({ page }) => {
      await show(page, o, combo);
      await expect(page).toHaveScreenshot(`offen-${o.name}-${comboName(combo)}.png`);
    });
  }
}
