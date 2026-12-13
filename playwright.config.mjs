import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.mjs",
  snapshotPathTemplate: "tests/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" },
    toMatchAriaSnapshot: { pathTemplate: "tests/__aria__/{arg}{ext}" },
  },
  use: { baseURL: "http://localhost:4173/patterns/" },
  webServer: { command: "node scripts/serve.mjs 4173", url: "http://localhost:4173/patterns/", reuseExistingServer: !process.env.CI },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // Vergleichsbilder und ARIA-Snapshots nur in Chromium; WebKit belegt Verhalten, nicht Pixel.
    // Den ARIA-Baum rechnet Playwright selbst aus dem DOM — er hängt nicht am Browser.
    { name: "webkit", use: { ...devices["Desktop Safari"] }, grepInvert: /@visual|@aria/ },
  ],
});
