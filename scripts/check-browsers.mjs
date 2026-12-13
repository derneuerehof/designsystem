// Browser-Prüfung: `pnpm check:browsers`. Jede CSS-Funktion des Pakets muss in den unterstützten
// Browsern laufen (README, „Unterstützte Browser“: Safari/iOS ab 17.0, Chrome/Edge/Firefox der
// letzten zwei Jahre) — oder im README als Verbesserung stehen (Spalte „Fehlt sie …“ nicht „—“).
// Daten: @mdn/browser-compat-data. Regeln in einem `@supports`-Block gelten als abgesichert.

import { readFile, readdir } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import bcd from "@mdn/browser-compat-data" with { type: "json" };
import { parseRules } from "./check.mjs";

const YEARS = 2;

/** Gibt es dort nicht, weil es dort nichts zu tun hätte. */
const NOT_APPLICABLE = {
  cursor: ["safari_ios"], // keine Maus
  resize: ["safari_ios"], // kein Ziehgriff auf Touch
  "text-size-adjust": ["safari", "firefox"], // nur gegen das Vergrößern von Text auf Mobilgeräten
};

/** Älteste Version je Browser, die laut README noch laufen muss. */
export function minVersions(data = bcd, today = new Date()) {
  const cutoff = new Date(today);
  cutoff.setFullYear(cutoff.getFullYear() - YEARS);
  const oldestSince = (browser) =>
    Object.entries(data.browsers[browser].releases)
      .filter(([, r]) => r.release_date && new Date(r.release_date) >= cutoff && new Date(r.release_date) <= today)
      .map(([v]) => v)
      .sort(cmp)[0];
  return { safari_ios: "17.0", safari: "17.0", chrome: oldestSince("chrome"), edge: oldestSince("edge"), firefox: oldestSince("firefox") };
}

function cmp(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/**
 * Läuft ein BCD-Eintrag ab `min`? Ohne Flag; mit Präfix nur, wenn die Regel die Präfix-Fassung
 * mitschreibt. Teilumsetzungen zählen als vorhanden — die Fußnoten betreffen Randfälle.
 */
export function supported(statements, min, declared = new Set(), prop = "") {
  for (const s of [statements].flat()) {
    if (!s || s.alternative_name || s.flags) continue;
    if (s.prefix && !declared.has(s.prefix + prop)) continue;
    const added = s.version_added;
    if (typeof added !== "string" || added === "preview") continue;
    if (cmp(added.replace("≤", ""), min) > 0) continue;
    if (typeof s.version_removed === "string" && cmp(s.version_removed, min) <= 0) continue;
    return true;
  }
  return false;
}

/** Funktionsnamen (color-mix, oklch …) → BCD-Eintrag, aus css.types gesammelt. */
const FUNCTIONS = new Map(
  Object.values(bcd.css.types).flatMap((type) =>
    Object.entries(type).filter(([k]) => k !== "__compat").map(([k, v]) => [k, v]),
  ),
);

/** Alle CSS-Funktionen einer Regel als { name, label, compat }. */
export function featuresOf({ selectors, declarations }) {
  const out = [];
  const add = (name, label, node, prop = name) => node?.__compat && out.push({ name, label, prop, compat: node.__compat });
  const sel = selectors.at(-1) ?? "";
  for (const at of selectors.filter((s) => s.startsWith("@"))) {
    const name = at.match(/^@([\w-]+)/)[1];
    add(name, `@${name}`, bcd.css["at-rules"][name]);
  }
  if (!sel.startsWith("@")) {
    for (const [, colons, name] of sel.matchAll(/(::?)([\w-]+)/g)) add(name, `${colons}${name}`, bcd.css.selectors[name]);
  }
  for (const { prop, value } of declarations) {
    if (prop.startsWith("--")) continue;
    const node = bcd.css.properties[prop];
    add(prop, prop, node);
    for (const [, fn] of value.matchAll(/([\w-]+)\(/g)) add(fn, `${fn}()`, FUNCTIONS.get(fn));
    for (const ident of value.replace(/[\w-]+\(|var\([^)]*\)/g, " ").match(/(?<![\w.-])[a-z][\w-]*/g) ?? []) {
      add(ident, `${prop}: ${ident}`, node?.[ident], prop);
      if (/^transition(-property)?$/.test(prop)) add(ident, `${ident} in Transitionen`, bcd.css.properties[ident]);
    }
  }
  return out;
}

/** Code-Spans der README-Zeilen, deren Spalte „Fehlt sie …“ eine Folge nennt (= Verbesserung). */
export function enhancements(readme) {
  const section = readme.split("## Unterstützte Browser")[1]?.split(/\n## /)[0] ?? "";
  return section
    .split("\n")
    .filter((line) => line.startsWith("| ") && !/\|\s*—[^|]*\|\s*$/.test(line))
    .flatMap((line) => [...line.split("|")[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]));
}

// ponytail: Media Features und Einheiten (dvh, lh) prüft das Skript nicht — eine unbekannte Media
// Query greift einfach nicht; Einheiten stehen im README. Nachrüsten, falls eine neue Einheit kommt.
// Kontrastmodus-Blöcke gelten nur unter Windows (Chrome, Edge, Firefox) und zählen deshalb ohne Safari.
export async function runBrowserCheck(root, today = new Date()) {
  const min = minVersions(bcd, today);
  const allowed = enhancements(await readFile(join(root, "README.md"), "utf8"));
  const files = [
    "base.css",
    ...(await readdir(join(root, "tokens"))).map((f) => `tokens/${f}`),
    "fonts/fonts.css",
    ...(await readdir(join(root, "components"))).filter((f) => f.endsWith(".css")).map((f) => `components/${f}`),
  ];
  const errors = new Map();
  for (const path of files) {
    for (const rule of parseRules(await readFile(join(root, path), "utf8"))) {
      if (rule.selectors.some((s) => s.startsWith("@supports"))) continue;
      const forced = rule.selectors.some((s) => /^@media\b.*forced-colors/.test(s));
      const declared = new Set(rule.declarations.map((d) => d.prop));
      for (const { name, label, prop, compat } of featuresOf(rule)) {
        const missing = Object.entries(min)
          .filter(([browser]) => !(forced && browser.startsWith("safari")))
          .filter(([browser]) => !NOT_APPLICABLE[prop]?.includes(browser))
          .filter(([browser, v]) => !supported(compat.support[browser], v, declared, prop))
          .map(([browser, v]) => `${browser} ${v}`);
        if (!missing.length || allowed.some((a) => a.includes(name))) continue;
        const key = `${path}: ${label}`;
        errors.set(key, `[browser] ${key} fehlt in ${missing.join(", ")} — absichern (@supports) oder im README als Verbesserung eintragen`);
      }
    }
  }
  return { errors: [...errors.values()], min };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { errors, min } = await runBrowserCheck(root);
  for (const e of errors) console.error(e);
  const range = Object.entries(min).map(([b, v]) => `${b} ${v}`).join(", ");
  console.log(errors.length ? `✖ ${errors.length} Fehler` : `✔ Browser: alles läuft ab ${range} oder steht als Verbesserung im README`);
  process.exitCode = errors.length ? 1 : 0;
}
