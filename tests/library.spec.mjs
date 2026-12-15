import { test, expect } from "@playwright/test";
import { SECTIONS, open } from "./helpers.mjs";

// Befunde aus Critique/Audit v0.2.0 zur Pattern-Library als Werkzeug.

test("F11: Theme-Wechsel ohne Neuladen, Scroll-Position bleibt", async ({ page }) => {
  await open(page, { width: 1280 });
  await page.evaluate(() => { window.plMarker = 1; scrollTo(0, 1500); });
  await page.locator('.pl-switch select[name="theme"]').selectOption("office");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "office");
  expect(page.url()).toContain("theme=office");
  expect(await page.evaluate(() => [window.plMarker, Math.round(scrollY)])).toEqual([1, 1500]);
  await page.locator('.pl-switch select[name="theme"]').selectOption("");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);
});

test("F5: Kontrast gegen das Zielpaar, nicht pauschal gegen surface", async ({ page }) => {
  await open(page);
  const swatch = async (token) => {
    const text = await page.locator(`.pl-swatch[data-token="${token}"]`).textContent();
    return [parseFloat(text.match(/(\d+(?:,\d+)?):1/)[1].replace(",", ".")), text];
  };
  const [onSolid, onSolidText] = await swatch("--color-on-solid");
  expect(onSolidText).toContain("--color-brand-solid");
  expect(onSolid).toBeGreaterThanOrEqual(4.5);
  const [accent, accentText] = await swatch("--color-inverse-accent");
  expect(accentText).toContain("--color-inverse-surface");
  expect(accent).toBeGreaterThanOrEqual(3);
  const [strong, strongText] = await swatch("--color-error-strong");
  expect(strongText).toContain("--color-error-soft");
  expect(strong).toBeGreaterThanOrEqual(4.5);
});

test("F5: Ziel neben dem Wert — Rand ohne Anforderung, Skeleton gegen 1,3", async ({ page }) => {
  await open(page);
  const text = (token) => page.locator(`.pl-swatch[data-token="${token}"]`).textContent();
  expect(await text("--color-border")).toContain("ohne Anforderung");
  expect(await text("--color-skeleton")).toContain("Ziel 1,3 ✓");
  expect(await text("--color-text")).toContain("Ziel 4,5 ✓");
  expect(await text("--color-border-control")).toContain("Ziel 3 ✓");
  expect(await page.locator(".pl-swatch", { hasText: "✗" }).count()).toBe(0);
});

test("F6: Farben beginnen mit den fünf Hof-Farben, die Kontrastmatrix ist eingeklappt dahinter", async ({ page }) => {
  await open(page);
  const hof = page.locator("#farben > ul.pl-hof > li");
  await expect(hof.locator(".pl-hof__name")).toHaveText(["Ziegel", "Lehm", "Oliv", "Ocker", "Schiefer"]);
  const pruefung = page.locator("#farben > details.pl-pruefung");
  await expect(pruefung).not.toHaveAttribute("open", /.*/);
  await expect(pruefung.locator("#pl-swatches .pl-swatch").first()).toBeAttached();
  // Flächen hängen an semantischen Tokens: im Büro schaltet Ziegel mit.
  const ziegel = hof.first().locator(".pl-hof__farbe");
  const brand = () => page.evaluate(() => {
    const p = Object.assign(document.createElement("span"), { style: "color: var(--color-brand-solid)" });
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  });
  await expect(ziegel).toHaveCSS("background-color", await brand());
  await page.locator('.pl-switch select[name="theme"]').selectOption("office");
  await expect(ziegel).toHaveCSS("background-color", await brand());
});

test("F23: Kontrastwerte mit deutschem Dezimalkomma", async ({ page }) => {
  await open(page);
  const texts = await page.locator(".pl-swatch").allTextContents();
  expect(texts.filter((t) => /\d\.\d/.test(t))).toEqual([]);
  expect(texts.some((t) => /\d,\d{1,2}:1/.test(t))).toBe(true);
});

test("F13: Schriftmuster nennt Token, rem, px, Zeilenhöhe und Gewicht, live je Dichte", async ({ page }) => {
  await open(page);
  await expect(page.locator("#schrift [style*='font-size']:not(.pl-type dt)")).toHaveCount(0);
  const dts = page.locator("#schrift dl.pl-type dt");
  expect(await dts.evaluateAll((ds) => ds.map((d) => d.dataset.rolle))).toEqual(["heading-1", "heading-2", "heading-3", "lead", "body", "small"]);
  const dd = page.locator("#schrift dl.pl-type dd");
  await expect(dd.first()).toContainText(/--text-heading-1 · [\d,]+ rem · \d+ px · Zeilenhöhe [\d,]+ · \S+/);
  const px = () => dd.evaluateAll((ds) => ds.map((d) => Number(d.textContent.match(/(\d+) px/)[1])));
  await page.locator('.pl-switch select[name="density"]').selectOption("kiosk");
  await expect.poll(px).toEqual([38, 28, 22, 20, 18, 16]);
});

test("F6/F13 am Handy: Hof-Farben zweispaltig, Schriftwerte brechen nur zwischen den Angaben", async ({ page }) => {
  await open(page, { width: 390, density: "kiosk" });
  const cols = await page.locator("#farben .pl-hof").evaluate((u) => getComputedStyle(u).gridTemplateColumns.split(" ").length);
  expect(cols).toBe(2);
  const split = await page.locator("#schrift .pl-type dd > span").evaluateAll((ss) => ss.filter((s) => s.getClientRects().length > 1).map((s) => s.textContent));
  expect(await page.locator("#schrift .pl-type dd > span").count()).toBe(6 * 5);
  expect(split).toEqual([]);
});

test("F27: Seitenkopf trägt die Wortmarke als Seitentitel", async ({ page }) => {
  await open(page);
  const h1 = page.locator("h1");
  await expect(h1).toHaveClass(/rh-wordmark/);
  await expect(h1.locator(".rh-wordmark__app")).toHaveText("Designsystem");
  await expect(page.getByRole("heading", { level: 1, name: "Neuer Re:hof Designsystem" })).toBeVisible();
});

test("F4: Snippets sind lauffähig — keine Library-Verdrahtung, JS daneben", async ({ page }) => {
  await open(page);
  expect(await page.locator("[data-open], [data-sheet]").count()).toBe(0);
  const js = (id) => page.locator(`#${id} pre[data-lang="js"]`).textContent();
  expect(await js("dialog")).toContain("showModal()");
  expect(await js("bottom-sheet")).toContain("openSheet(");
  expect(await js("toast")).toContain("showPopover()");
  expect(await page.locator('#toast pre[data-lang="html"]').textContent()).toContain('class="rh-toast"');
});

test("F1: Inhaltsverzeichnis führt zu jedem Abschnitt, jede Überschrift hat einen Anker", async ({ page }) => {
  await open(page, { width: 1280 });
  const toc = page.getByRole("navigation", { name: "Inhalt" });
  const ids = await page.locator(".pl-main > section[id]").evaluateAll((s) => s.map((e) => e.id));
  expect(ids).toEqual(expect.arrayContaining(SECTIONS));
  for (const id of ids) {
    await expect(toc.locator(`a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id} h2 a[href="#${id}"]`)).toHaveCount(1);
  }
});

test("F1: am Handy ist das Inhaltsverzeichnis eingeklappt, am Desktop offen", async ({ page }) => {
  await open(page, { width: 390 });
  await expect(page.locator(".pl-toc details")).not.toHaveAttribute("open", /.*/);
  await open(page, { width: 1280 });
  await expect(page.locator(".pl-toc details")).toHaveAttribute("open", "");
});

test("F12: Vergleichsfeld zeigt Hof standard, Büro compact und Hof kiosk nebeneinander", async ({ page }) => {
  await open(page, { width: 1280 });
  const frames = page.locator("#vergleich iframe");
  await expect(frames).toHaveCount(3);
  const combos = [];
  for (let i = 0; i < 3; i++) {
    const frame = page.frameLocator("#vergleich iframe").nth(i);
    await expect(frame.locator(".rh-table")).toBeVisible();
    combos.push(await frame.locator("html").evaluate((h) => `${h.dataset.theme ?? "hof"}/${h.dataset.density ?? "standard"}`));
  }
  expect(combos).toEqual(["hof/standard", "office/compact", "hof/kiosk"]);
});

test("F31: Vorführrahmen ohne eigene Fläche — Komponenten stehen auf der Seite", async ({ page }) => {
  await open(page);
  await expect(page.locator(".pl-demo").first()).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("F35: Demo-Rahmen lässt bei 200 % auf 390 px Platz — kein Wort im Segment-Umschalter getrennt", async ({ page }) => {
  await open(page, { width: 390 });
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  const lines = await page.locator("#segmented .rh-segmented > label").evaluateAll((labels) =>
    labels.map((l) => {
      const r = document.createRange();
      r.selectNodeContents(l.lastChild);
      return [l.textContent, new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size];
    }));
  expect(lines).toEqual([["Übersicht", 1], ["Wohnung", 1], ["Hof", 1]]);
});

test("F16/F17: jeder Komponenten-Abschnitt nennt die Klasse als Code und verlinkt seine Doku", async ({ page }) => {
  await open(page);
  const version = (await page.evaluate(() => fetch("../package.json").then((r) => r.json()))).version;
  await expect(page.locator("#pl-version")).toHaveText(version);
  for (const id of SECTIONS) {
    const meta = page.locator(`#${id} .pl-meta`);
    await expect(meta.locator("code")).toHaveText(id === "bottom-sheet" ? "rh-sheet" : `rh-${id}`);
    await expect(meta.locator("a")).toHaveAttribute("href",
      `https://github.com/derneuerehof/designsystem/blob/v${version}/components/${id}.md`);
  }
});

test("F17: Fußzeile mit Doku für Menschen und Agenten, Änderungen und Weg nach oben", async ({ page }) => {
  await open(page);
  const footer = page.locator("footer.pl-footer");
  for (const file of ["README.md", "AGENTS.md", "CHANGELOG.md"])
    await expect(footer.locator(`a[href$="/${file}"]`)).toHaveCount(1);
  await expect(footer.getByRole("link", { name: "Nach oben" })).toHaveAttribute("href", "#");
});

test("F19: Einstieg in zwei, drei Sätzen vor dem ersten Abschnitt", async ({ page }) => {
  await open(page);
  const intro = await page.locator(".pl-main > .pl-intro").innerText();
  expect(intro.split(/[.!?](\s|$)/).filter((s) => s.trim().length > 10).length).toBeGreaterThanOrEqual(2);
  expect(await page.locator(".pl-main > *").first().evaluate((el) => el.className)).toBe("pl-intro");
});

test("F18: Snippets eingeklappt, als benannte Region, Tab-Stopp nur bei Überlauf", async ({ page }) => {
  await open(page, { width: 1280 });
  const codes = page.locator(".pl-main details.pl-code");
  expect(await codes.count()).toBeGreaterThan(15);
  expect(await codes.evaluateAll((ds) => ds.filter((d) => d.open).length)).toBe(0);
  expect(await page.locator(".pl-main pre:not(details.pl-code pre)").count()).toBe(0);
  const labels = await page.locator(".pl-main details.pl-code pre").evaluateAll((ps) => ps.map((p) => [p.getAttribute("role"), p.getAttribute("aria-label")]));
  expect(labels.every(([role]) => role === "region")).toBe(true);
  expect(new Set(labels.map(([, l]) => l)).size).toBe(labels.length);
  // Geschlossen kein Tab-Stopp; offen nur, wo der Code seitlich überläuft.
  expect(await page.locator(".pl-main pre[tabindex]").count()).toBe(0);
  await page.locator("#button details.pl-code summary").first().click();
  const pres = page.locator("#button details.pl-code[open] pre");
  expect(await pres.count()).toBeGreaterThan(0);
  // Den Tab-Stopp setzt ein ResizeObserver, also asynchron: warten, bis kein Block widerspricht.
  await expect.poll(() => pres.evaluateAll((ps) => ps.filter((p) => (p.scrollWidth > p.clientWidth) !== (p.tabIndex === 0)).length)).toBe(0);
});

test("Offener Code bei 390 px scrollt im Block, nicht die Seite; breite Blöcke bekommen den Tab-Stopp", async ({ page }) => {
  await open(page, { width: 390 });
  await page.locator(".pl-main details.pl-code").evaluateAll((ds) => ds.forEach((d) => { d.open = true; }));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const pres = page.locator(".pl-main details.pl-code pre");
  expect(await pres.evaluateAll((ps) => ps.some((p) => p.scrollWidth > p.clientWidth))).toBe(true);
  // Der ResizeObserver setzt tabindex asynchron nach dem Layout: warten statt einmal lesen.
  await expect
    .poll(() => pres.evaluateAll((ps) => ps.filter((p) => p.scrollWidth > p.clientWidth !== (p.tabIndex === 0)).length))
    .toBe(0);
});

test("F32: Fraunces wird vor dem Stylesheet vorgeladen", async ({ page }) => {
  await open(page);
  const link = page.locator('head link[rel="preload"][as="font"]');
  await expect(link).toHaveAttribute("href", "../fonts/fraunces-latin.woff2");
  await expect(link).toHaveAttribute("crossorigin", "");
  expect(await page.evaluate(() => {
    const els = [...document.head.querySelectorAll("link")];
    return els.findIndex((l) => l.rel === "preload") < els.findIndex((l) => l.rel === "stylesheet");
  })).toBe(true);
});

test("F33: Gedankenstrich im sichtbaren Text als Halbgeviert", async ({ page }) => {
  await open(page);
  expect(await page.locator("body").innerText()).not.toContain("—");
});

test("F4: Am Handy klebt „Inhalt“ oben; ein Eintrag springt hin und schließt das Verzeichnis", async ({ page }) => {
  await open(page, { width: 390 });
  await page.locator("#table").scrollIntoViewIfNeeded();
  const summary = page.locator(".pl-toc summary");
  await expect(summary).toBeInViewport();
  expect((await summary.boundingBox()).y).toBeLessThan(8);
  await summary.click();
  await page.locator('.pl-toc a[href="#pill"]').click();
  await expect(page.locator(".pl-toc details")).not.toHaveAttribute("open", /.*/);
  const bar = await page.locator(".pl-toc").boundingBox();
  const heading = await page.locator("#pill h2").boundingBox();
  expect(heading.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
  expect(heading.y).toBeLessThan(200);
});

test("F4: Am Desktop bleibt das Verzeichnis offen in der Seitenspalte", async ({ page }) => {
  await open(page, { width: 1280 });
  await page.locator('.pl-toc a[href="#pill"]').click();
  await expect(page.locator(".pl-toc details")).toHaveAttribute("open", "");
});

test("F2: „Rückgängig“ bestätigt mit „Wiederhergestellt.“ und gibt den Fokus an den Auslöser zurück", async ({ page }) => {
  await open(page, { width: 390 });
  const opener = page.getByRole("button", { name: "Toast zeigen" });
  await opener.click();
  const toast = page.locator("#demo-toast");
  await expect(toast.locator('[role="status"]')).toHaveText("Wunsch gelöscht.");
  await toast.getByRole("button", { name: "Rückgängig" }).click();
  await expect(toast.locator('[role="status"]')).toHaveText("Wiederhergestellt.");
  await expect(toast.getByRole("button", { name: "Rückgängig" })).toBeHidden();
  await expect(opener).toBeFocused();
  // Ein neuer Toast hat wieder „Rückgängig“.
  await opener.click();
  await expect(toast.getByRole("button", { name: "Rückgängig" })).toBeVisible();
});

test("F3: Snippets zeigen den Paketpfad, nicht den Pfad dieser Seite", async ({ page }) => {
  await open(page);
  const js = await page.locator(".pl-code pre[data-lang=js]").allTextContents();
  expect(js.filter((t) => t.includes("../js/"))).toEqual([]);
  expect(js.some((t) => t.includes('from "@derneuerehof/designsystem/bottom-sheet.js"'))).toBe(true);
});

test("F5: Pills zeigen Zustände — brand nicht als Kategorie wie „Mitglied“", async ({ page }) => {
  await open(page);
  await expect(page.locator("#pill .rh-pill", { hasText: "Mitglied" })).toHaveCount(0);
});
