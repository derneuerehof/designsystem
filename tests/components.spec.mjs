import { test, expect } from "@playwright/test";
import { LONG, expectColor, expectNoOverflow, fixture, open } from "./helpers.mjs";

test.describe("button", () => {
  const sizes = (page) =>
    fixture(
      page,
      ["sm", "md", "lg"].map((s) => `<button class="rh-button" data-size="${s}">${s}</button>`).join(""),
    );

  for (const [density, expected] of [
    ["", ["44px", "48px", "56px"]],
    ["compact", ["44px", "44px", "52px"]],
    ["kiosk", ["56px", "56px", "64px"]],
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
      await expectColor(el, "background-color", "--color-brand-solid");
      await el.hover();
      await expectColor(el, "background-color", "--color-brand-strong");
      await expectColor(el, "color", "--color-on-solid");
    });
  }

  // error ist der Name wie bei Banner und Pill; danger bleibt als Alias, damit nichts bricht (F7).
  for (const tone of ["error", "danger"]) {
    test(`Ton ${tone}`, async ({ page }) => {
      await open(page);
      const box = await fixture(
        page,
        `<button class="rh-button" data-tone="${tone}">Löschen</button>` +
          `<button class="rh-button" data-variant="secondary" data-tone="${tone}">Löschen</button>`,
      );
      await expectColor(box.locator("button").first(), "background-color", "--color-error-solid");
      await expectColor(box.locator("button").nth(1), "border-top-color", "--color-error");
    });
  }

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
    await expectColor(el, "background-color", "--color-surface-muted");
    await expectColor(el, "color", "--color-text-muted");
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
    await expectColor(box.locator("#f-name"), "border-top-color", "--color-border-control");
    await expectColor(box.locator("#f-tel"), "border-top-color", "--color-error");
    const error = box.locator(".rh-field__error");
    await expect(error).toHaveCSS("font-size", "16px"); // Hof: Lesegröße (F9)
    await expect(box.locator(".rh-field__label").first()).toHaveCSS("font-size", "16px"); // F13
    await expectColor(error, "color", "--color-error-strong");
    expect(await error.evaluate((e) => getComputedStyle(e, "::before").maskImage)).not.toBe("none");
  });

  test("Büro: Label, Hinweis und Fehler kompakt in --text-small", async ({ page }) => {
    await open(page, { theme: "office" });
    const box = await fixture(page, FIELD);
    const small = await box.evaluate((b) => {
      const p = Object.assign(document.createElement("span"), { style: "font-size: var(--text-small)" });
      b.append(p);
      return getComputedStyle(p).fontSize;
    });
    for (const sel of [".rh-field__label", ".rh-field__hint", ".rh-field__error"])
      expect(await box.locator(sel).first().evaluate((e) => getComputedStyle(e).fontSize), sel).toBe(small);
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
    const mask = await box.locator(".rh-select").evaluate((e) => {
      const s = getComputedStyle(e, "::after");
      return s.maskImage || s.webkitMaskImage;
    });
    expect(mask).toContain("chevron-down.svg");
    await expectColor(box.locator(".rh-select"), "background-color", "--color-text-muted", "::after");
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

  test("gesperrt: die iOS-Abdunklung (opacity .4 aus dem UA-Stil) greift nicht", async ({ page }) => {
    await open(page);
    // Nachbildung der iOS-Safari-Vorgabe, die Linux-WebKit nicht hat.
    await page.addStyleTag({ content: "input:disabled, select:disabled { opacity: 0.4; }" });
    const box = await fixture(page, '<input class="rh-input" disabled value="x" /><div class="rh-select"><select disabled><option>x</option></select></div>');
    for (const sel of ["input", "select"]) await expect(box.locator(sel)).toHaveCSS("opacity", "1");
  });

  test("gesperrt über Tokens", async ({ page }) => {
    await open(page);
    const box = await fixture(page, FIELD);
    await expectColor(box.locator("#f-aus"), "background-color", "--color-surface-muted");
    await expect(box.locator("#f-aus")).toHaveCSS("opacity", "1");
  });
});

test.describe("inhalt", () => {
  const TONES = ["neutral", "brand", "success", "warning", "error", "info"];

  test("Pill-Schrift: 14 px, in compact 13 px", async ({ page }) => {
    await open(page);
    let box = await fixture(page, '<span class="rh-pill">Offen</span>');
    await expect(box.locator(".rh-pill")).toHaveCSS("font-size", "14px");
    await open(page, { density: "compact" });
    box = await fixture(page, '<span class="rh-pill">Offen</span>');
    await expect(box.locator(".rh-pill")).toHaveCSS("font-size", "13px");
  });

  test("Pill-Töne", async ({ page }) => {
    await open(page);
    const box = await fixture(page, TONES.map((t) => `<span class="rh-pill" data-tone="${t}">${t}</span>`).join(""));
    for (const [i, t] of TONES.entries()) {
      const pill = box.locator(".rh-pill").nth(i);
      await expectColor(pill, "color", `--color-${t}-strong`);
      await expectColor(pill, "background-color", `--color-${t}-soft`);
    }
  });

  test("Banner ohne Seitenstreifen", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<div class="rh-banner" data-tone="warning" role="status">Achtung</div>');
    const b = box.locator(".rh-banner");
    const [left, right] = await b.evaluate((e) => [getComputedStyle(e).borderLeftWidth, getComputedStyle(e).borderRightWidth]);
    expect(left).toBe(right);
    expect(await b.evaluate((e) => getComputedStyle(e, "::before").maskImage)).toContain("warning.svg");
  });

  test("Karte als Link: Tab, Fokusring, Pfeil", async ({ page, browserName }) => {
    await open(page);
    const box = await fixture(page, '<a class="rh-card" href="#x"><h3 class="rh-card__title">Ferienwohnung</h3><p>4 Betten</p></a>');
    const card = box.locator(".rh-card");
    await card.evaluate((e) => {
      const start = Object.assign(document.createElement("span"), { tabIndex: 0 });
      e.before(start);
      start.focus();
    });
    await page.keyboard.press("Tab");
    // WebKit auf macOS springt per Tab nicht auf Links (Systemeinstellung); dort nach dem Tastendruck direkt fokussieren.
    if (browserName === "webkit") await card.focus();
    await expect(card).toBeFocused();
    await expect(card).toHaveCSS("outline-width", "3px");
    expect(await card.evaluate((e) => getComputedStyle(e, "::after").maskImage)).toContain("arrow-right.svg");
  });

  test("Details öffnet, Pfeil dreht sich", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<details class="rh-details"><summary>Mehr erfahren</summary><p>Inhalt</p></details>');
    const arrow = () => box.locator("summary").evaluate((e) => getComputedStyle(e, "::after").transform);
    const before = await arrow();
    await box.locator("summary").click();
    await expect(box.locator("details")).toHaveAttribute("open", "");
    await expect.poll(arrow).not.toBe(before);
  });

  test("lange Wörter: Pill und Kartentitel", async ({ page }) => {
    await open(page);
    await expectNoOverflow(page, `<span class="rh-pill">${LONG}</span>`, ".rh-pill");
    await page.locator("#long").evaluate((e) => e.remove());
    await expectNoOverflow(page, `<article class="rh-card"><h3 class="rh-card__title">${LONG}</h3></article>`, ".rh-card");
  });
});

test.describe("navigation", () => {
  test("Tabs: Links, genau einer aktuell und hervorgehoben", async ({ page }) => {
    await open(page);
    const tabs = page.locator("#tabs .rh-tabs").first();
    expect(await tabs.locator('[role="tab"]').count()).toBe(0);
    const current = tabs.locator('a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    const other = tabs.locator("a:not([aria-current])").first();
    const shadow = (l) => l.evaluate((e) => getComputedStyle(e).boxShadow);
    expect(await shadow(current)).not.toBe(await shadow(other));
  });

  // F8: Tabs (Navigation) und Segment-Umschalter (Filter) müssen unterscheidbar sein.
  test("Tabs: Unterstrich statt Pille — keine Fläche, aktiv 3 px in Markenfarbe", async ({ page }) => {
    await open(page);
    const tabs = page.locator("#tabs .rh-tabs").first();
    await expect(tabs).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const current = tabs.locator('a[aria-current="page"]');
    await expect(current).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const [shadow, brand] = await current.evaluate(async (e) => {
      const { toRgba, tokenColor } = await import("/patterns/contrast.js");
      const m = getComputedStyle(e).boxShadow.match(/^(.*) 0px -3px 0px 0px inset$/);
      return [m ? toRgba(m[1]) : null, tokenColor("--color-brand")];
    });
    expect(shadow, "inset 0 -3px 0 <brand>").not.toBeNull();
    shadow.forEach((v, i) => expect(Math.abs(v - brand[i])).toBeLessThanOrEqual(i < 3 ? 1 : 0.01));
  });

  test("Tabs in der Kopfzeile: Grundlinie läuft bis zum Rand der Hülle", async ({ page }) => {
    await open(page, { width: 1280 });
    const [nav, shell, inset] = await page.evaluate(() => {
      const shell = document.querySelector("#demo-shell-top");
      const nav = shell.querySelector(".rh-shell__nav");
      return [nav.getBoundingClientRect().right, shell.getBoundingClientRect().right, parseFloat(getComputedStyle(nav).marginInlineEnd)];
    });
    expect(Math.round(nav)).toBe(Math.round(shell - inset));
  });

  test("Tabs: Hover zeigt einen schmaleren Unterstrich als aktiv", async ({ page }) => {
    await open(page);
    const other = page.locator("#tabs .rh-tabs a:not([aria-current])").first();
    await other.hover();
    await expect.poll(() => other.evaluate((e) => getComputedStyle(e).boxShadow)).toMatch(/0px -2px 0px 0px inset$/);
  });

  for (const density of ["standard", "kiosk"]) {
    test(`Tabs und Segmente gleich hoch (${density})`, async ({ page }) => {
      await open(page, { density });
      const tab = page.locator("#tabs .rh-tabs a").first();
      const seg = page.locator("#segmented .rh-segmented label").first();
      const md = await page.evaluate(() => {
        const p = Object.assign(document.createElement("div"), { style: "block-size: var(--size-control-md)" });
        document.body.append(p);
        return p.offsetHeight;
      });
      for (const l of [tab, seg]) expect(await l.evaluate((e) => e.offsetHeight)).toBe(md);
    });
  }

  test("Ein-Zeichen-Tabs und -Segmente sind ≥ 44 px breit", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<nav class="rh-tabs" aria-label="x"><a href="#x">A</a></nav><fieldset class="rh-segmented"><legend class="rh-visually-hidden">y</legend><label><input type="radio" name="y" />B</label></fieldset>');
    for (const sel of [".rh-tabs > a", ".rh-segmented > label"]) expect((await box.locator(sel).boundingBox()).width).toBeGreaterThanOrEqual(44);
  });

  test("Segment-Umschalter: Pfeil rechts wählt das nächste", async ({ page }) => {
    await open(page);
    const radios = page.locator("#segmented .rh-segmented input");
    await radios.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(radios.nth(1)).toBeChecked();
  });

  test("Hülle topbar: Kopf oben, Abmelden als Text", async ({ page }) => {
    await open(page);
    const shell = page.locator("#demo-shell-top");
    const top = async (sel) => (await shell.locator(sel).boundingBox()).y;
    expect(await top(".rh-shell__header")).toBeLessThan(await top(".rh-shell__main"));
    expect(await top(".rh-shell__header")).toBeLessThanOrEqual(await top(".rh-shell__nav"));
    await expect(shell.getByText("Abmelden", { exact: true })).toBeVisible();
    expect(await shell.locator(".rh-shell__main").evaluate((e) => getComputedStyle(e).containerType)).toBe("inline-size");
  });

  test("Hülle sidebar: Navigation links, invers, Fokusring invers", async ({ page, browserName }) => {
    await open(page, { width: 1280 });
    const shell = page.locator("#demo-shell-side");
    const nav = shell.locator(".rh-shell__nav");
    const navBox = await nav.boundingBox();
    expect(navBox.x + navBox.width).toBeLessThanOrEqual((await shell.locator(".rh-shell__main").boundingBox()).x);
    await expectColor(nav, "background-color", "--color-inverse-surface");
    const current = nav.locator('a[aria-current="page"]');
    await expectColor(current, "border-left-color", "--color-inverse-accent");
    await current.evaluate((e) => {
      const start = Object.assign(document.createElement("span"), { tabIndex: 0 });
      e.before(start);
      start.focus();
    });
    await page.keyboard.press("Tab");
    if (browserName === "webkit") await current.focus();
    await expectColor(current, "outline-color", "--color-focus-inverse");
    await expect(shell.getByText("Abmelden", { exact: true })).toBeVisible();
  });
});

test.describe("tabelle", () => {
  const px = (l, prop) => l.evaluate((e, p) => parseFloat(getComputedStyle(e)[p]), prop);

  test("Kopf klebt", async ({ page }) => {
    await open(page);
    await expect(page.locator("#table .rh-table th").first()).toHaveCSS("position", "sticky");
  });

  test("Zahlen rechtsbündig, Beträge in Mono", async ({ page }) => {
    await open(page);
    const t = page.locator("#table .rh-table");
    // text-align: end — im deutschen (links-nach-rechts) Satz rechtsbündig.
    for (const type of ["number", "amount"]) await expect(t.locator(`td[data-type="${type}"]`).first()).toHaveCSS("text-align", /^(right|end)$/);
    const mono = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--font-family-mono").trim());
    const family = await t.locator('td[data-type="amount"]').first().evaluate((e) => getComputedStyle(e).fontFamily);
    expect(family.replaceAll('"', "")).toBe(mono.replaceAll('"', "")); // WebKit lässt die Anführungszeichen weg
  });

  test("Sortierkopf: Button ≥ 44 × 44, fokussierbar", async ({ page }) => {
    await open(page);
    const b = page.locator("#table th[aria-sort] > button").first();
    const box = await b.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await b.focus();
    await expect(b).toBeFocused();
  });

  for (const [density, min] of [["standard", 14], ["compact", 13]]) {
    test(`Schrift ≥ ${min} px (${density})`, async ({ page }) => {
      await open(page, { density });
      for (const sel of ["th", "td"]) expect(await px(page.locator(`#table .rh-table ${sel}`).first(), "fontSize")).toBeGreaterThanOrEqual(min);
    });
  }

  test("trennt keine Wörter in Zellen, auch wenn außen hyphens: auto gilt", async ({ page }) => {
    await open(page);
    await page.locator("#table .rh-table").evaluate((e) => (e.parentElement.style.hyphens = "auto"));
    await expect(page.locator("#table .rh-table td").first()).toHaveCSS("hyphens", "manual");
  });

  test("langer Spaltenkopf bricht um (mehrspaltig, 200 px)", async ({ page }) => {
    await open(page);
    // Linux-WebKit (CI-Container) hat keine Trenn-Wörterbücher; Safari auf iPhone und Mac schon.
    const canHyphenate = await page.evaluate((word) => {
      const p = Object.assign(document.createElement("p"), { textContent: word, style: "inline-size: 4em; hyphens: auto" });
      document.body.append(p);
      const ok = p.scrollWidth <= p.clientWidth;
      p.remove();
      return ok;
    }, LONG);
    test.skip(!canHyphenate, "Browser ohne Silbentrennung für Deutsch");
    const box = await fixture(page, `<div style="inline-size: 200px"><div class="rh-table"><table><thead><tr><th>${LONG}</th><th>Quartier</th><th data-type="number">Nächte</th></tr></thead><tbody><tr><td>Bauer</td><td>Hof</td><td data-type="number">5</td></tr></tbody></table></div></div>`);
    const lines = await box.locator("th").first().evaluate((th) => {
      const r = document.createRange();
      r.selectNodeContents(th);
      return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
    });
    expect(lines).toBeGreaterThan(1);
  });

  test("Zeilenköpfe kleben nicht und sehen nicht wie Spaltenköpfe aus", async ({ page }) => {
    await open(page);
    const box = await fixture(page, '<div class="rh-table"><table><thead><tr><th scope="col">Partei</th></tr></thead><tbody><tr><th scope="row">Bauer</th></tr></tbody></table></div>');
    const row = box.locator('th[scope="row"]');
    await expect(row).toHaveCSS("position", "static");
    const cellSize = await page.locator("#table td").first().evaluate((e) => getComputedStyle(e).fontSize);
    await expect(row).toHaveCSS("font-size", cellSize);
  });

  test("schmal: Tabelle scrollt, Seite nicht; lange Wörter im Kopf", async ({ page }) => {
    await open(page);
    await expect(page.locator("#table .rh-table")).toHaveCSS("overflow-x", "auto");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expectNoOverflow(page, `<div class="rh-table"><table><thead><tr><th>${LONG}</th></tr></thead></table></div>`, "th");
  });
});

test.describe("befunde v0.2.0", () => {
  for (const [theme, px] of [["", "16px"], ["office", "14px"]]) {
    test(`Hinweis und Fehler am Feld: ${px} (${theme || "hof"})`, async ({ page }) => {
      await open(page, { theme });
      await expect(page.locator("#field .rh-field__hint").first()).toHaveCSS("font-size", px);
      await expect(page.locator("#field .rh-field__error").first()).toHaveCSS("font-size", px);
    });
  }

  test("Sheet: Feld und Knopf im Inhalt mit Abstand (F23)", async ({ page }) => {
    await open(page);
    await fixture(page, `<div class="rh-sheet__body"><div class="rh-field"><label class="rh-field__label" for="f23">Wer?</label><input class="rh-input" id="f23" /></div><p><button class="rh-button">Quartier wählen</button></p></div>`);
    const field = await page.locator("#fixture .rh-field").boundingBox();
    const p = await page.locator("#fixture .rh-sheet__body > p").boundingBox();
    // --space-4 = 1rem
    const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    expect(p.y - (field.y + field.height)).toBeGreaterThanOrEqual(rem - 0.5);
  });

  test("Schließen-Knöpfe in Dialog und Sheet in einer Form (F22)", async ({ page }) => {
    await open(page);
    await fixture(page, `<button class="rh-dialog__close" aria-label="Schließen">x</button><button class="rh-sheet__close" aria-label="Schließen">x</button>`);
    const look = (sel) => page.locator(`#fixture ${sel}`).evaluate((e) => {
      const c = getComputedStyle(e);
      return [c.backgroundColor, c.borderRadius, c.color, c.inlineSize, c.blockSize];
    });
    expect(await look(".rh-sheet__close")).toEqual(await look(".rh-dialog__close"));
    await page.locator("#fixture .rh-dialog__close").hover();
    const dialogHover = await look(".rh-dialog__close");
    await page.locator("#fixture .rh-sheet__close").hover();
    expect(await look(".rh-sheet__close")).toEqual(dialogHover);
  });

  test("Seitenleiste unter 64rem: aktive Seite unterstrichen statt Seitenstrich (F21)", async ({ page }) => {
    await open(page, { width: 390 });
    const current = page.locator('#demo-shell-side .rh-shell__nav a[aria-current="page"]');
    await expect(current).toHaveCSS("border-left-width", "0px");
    await expect(current).toHaveCSS("border-bottom-width", "3px");
    await expectColor(current, "border-bottom-color", "--color-inverse-accent");
    // Ein Zeichen in der Zeile: nur der Unterstrich, keine Fläche (sonst wirkt er wie ein Pillenrand).
    await expect(current).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(current).toHaveCSS("border-left-width", "3px");
    await expect(current).toHaveCSS("border-bottom-width", "0px");
    await expectColor(current, "background-color", "--color-inverse-border");
  });

  test("Tabellenkopf in compact nicht unter 14 px", async ({ page }) => {
    await open(page, { theme: "office", density: "compact" });
    await expect(page.locator("#table .rh-table thead th").first()).toHaveCSS("font-size", "14px");
  });
});

test.describe("wortmarke", () => {
  const MARK = `<a class="rh-wordmark" href="/"><span class="rh-wordmark__hof">Neuer Re:hof</span><span class="rh-wordmark__app">Wunschzettel</span></a>`;

  for (const shell of ["#demo-shell-top", "#demo-shell-side"]) {
    test(`steht als erstes Kind im Kopf der Hülle (${shell})`, async ({ page }) => {
      await open(page);
      const first = page.locator(`${shell} .rh-shell__header > :first-child`);
      await expect(first).toHaveClass("rh-wordmark");
      await expect(first.locator(".rh-wordmark__hof")).toHaveText("Neuer Re:hof");
      await expect(first).toHaveAttribute("href", /./);
    });

    for (const theme of ["", "office"]) {
      test(`Farben im Kopf: Marke und gedämpfter App-Name (${shell}, ${theme || "hof"})`, async ({ page }) => {
        await open(page, { theme });
        const mark = page.locator(`${shell} .rh-wordmark`);
        await expectColor(mark.locator(".rh-wordmark__hof"), "color", "--color-brand");
        await expectColor(mark.locator(".rh-wordmark__app"), "color", "--color-text-muted");
      });
    }
  }

  test("Teile untereinander, ohne Unterstrich", async ({ page }) => {
    await open(page);
    const box = await fixture(page, MARK);
    const mark = box.locator(".rh-wordmark");
    await expect(mark).toHaveCSS("flex-direction", "column");
    await expect(mark).toHaveCSS("text-decoration-line", "none");
    await expect(mark.locator(".rh-wordmark__hof")).toHaveCSS("font-weight", "700");
  });

  test("groß (Anmeldeseite): zentriert, Überschrift-1 und Fließtext", async ({ page }) => {
    await open(page);
    const box = await fixture(page, MARK.replace('class="rh-wordmark"', 'class="rh-wordmark" data-size="lg"'));
    const mark = box.locator(".rh-wordmark");
    await expect(mark).toHaveCSS("align-items", "center");
    const [hof, app, h1, body] = await mark.evaluate((el) => {
      const probe = (v) => { const s = document.createElement("span"); s.style.fontSize = `var(${v})`; el.append(s); const r = getComputedStyle(s).fontSize; s.remove(); return r; };
      return [getComputedStyle(el.children[0]).fontSize, getComputedStyle(el.children[1]).fontSize, probe("--text-heading-1"), probe("--text-body")];
    });
    expect([hof, app]).toEqual([h1, body]);
  });
});

test("Toast: ausgeblendete Aktion (hidden) verschwindet trotz display der Komponente", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Toast zeigen" }).click();
  const action = page.locator("#demo-toast .rh-toast__action");
  await action.evaluate((b) => (b.hidden = true));
  await expect(action).toBeHidden();
});
