// ARIA-Snapshots: was ein Screenreader von jeder Vorführung der Pattern-Library erfährt — Rollen,
// Namen, Zustände. axe findet Regelverstöße; diese Snapshots zeigen jede Änderung am Vorgelesenen,
// auch eine regelkonforme. Neu erzeugen: `pnpm aria:update`, dann den Diff im PR lesen.
import { test, expect } from "@playwright/test";
import { SECTIONS, open } from "./helpers.mjs";

for (const id of SECTIONS) {
  test(`@aria ${id}`, async ({ page }) => {
    await open(page);
    const demos = page.locator(`#${id} .pl-demo`);
    const count = await demos.count();
    expect(count, `#${id} hat keine .pl-demo`).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      // Leerer Baum (z. B. Skeleton, aria-hidden) hat keine Datei; wird er hörbar, fehlt sie → Fehler.
      if (!(await demos.nth(i).ariaSnapshot()).trim()) continue;
      await expect(demos.nth(i)).toMatchAriaSnapshot({ name: `${id}-${i + 1}.aria.yml` });
    }
  });
}
