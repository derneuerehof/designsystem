import { test, expect } from "@playwright/test";
import { SECTIONS, VISUAL_COMBOS, comboName, open } from "./helpers.mjs";

for (const id of SECTIONS) {
  for (const combo of VISUAL_COMBOS) {
    for (const width of [390, 1280]) {
      test(`@visual ${id} ${comboName(combo)} @${width}`, async ({ page }) => {
        await open(page, { ...combo, width });
        await expect(page.locator(`#${id}`)).toHaveScreenshot(`${id}-${comboName(combo)}-${width}.png`);
      });
    }
  }

  test(`@visual ${id} Fokus`, async ({ page }) => {
    await open(page);
    // Startpunkt direkt vor dem Abschnitt, dann per Tab hinein: echtes :focus-visible.
    await page.locator(`#${id}`).evaluate((el) => {
      const start = Object.assign(document.createElement("span"), { tabIndex: 0 });
      el.prepend(start);
      start.focus();
    });
    await page.keyboard.press("Tab");
    await expect(page.locator(`#${id}`)).toHaveScreenshot(`${id}-fokus.png`);
  });
}
