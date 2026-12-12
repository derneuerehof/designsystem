import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { ALL_COMBOS, comboName, open } from "./helpers.mjs";

for (const combo of ALL_COMBOS) {
  for (const width of [390, 1280]) {
    test(`axe ohne Verstöße: ${comboName(combo)} @${width}`, async ({ page }) => {
      await open(page, { ...combo, width });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    });
  }
}
