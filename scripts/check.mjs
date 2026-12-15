// Prüfskript des Designsystems: `pnpm check`. Ohne Abhängigkeiten.
// Regeln: Korrektur-Spec, Abschnitt 8 „Prüfskript“. Jede Meldung beginnt mit [regel].

import { readFile, readdir, access } from "node:fs/promises";
import { join, dirname, normalize, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/**
 * Zerlegt CSS in Regeln mit ihrer Selektor-Kette (inkl. At-Rule-Präludien).
 * Klein gehalten: Kommentare raus, Klammern zählen, Strings und runde Klammern respektieren.
 */
export function parseRules(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  const stack = []; // { selector, declarations }
  let buf = "";
  let quote = null;
  let parens = 0;

  const flushDeclarations = (text) => {
    const top = stack.at(-1);
    if (!top) return;
    for (const part of splitTop(text, ";")) {
      const i = part.indexOf(":");
      if (i < 0) continue;
      const prop = part.slice(0, i).trim();
      const value = part.slice(i + 1).trim();
      if (prop) top.declarations.push({ prop, value });
    }
  };

  for (const ch of src) {
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") parens++;
    else if (ch === ")") parens--;
    else if (parens === 0 && ch === "{") {
      const cut = lastTopIndex(buf, ";");
      flushDeclarations(buf.slice(0, cut + 1));
      stack.push({ selector: buf.slice(cut + 1).trim(), declarations: [] });
      buf = "";
      continue;
    } else if (parens === 0 && ch === "}") {
      flushDeclarations(buf);
      buf = "";
      const block = stack.pop();
      if (block?.declarations.length) {
        rules.push({
          selectors: [...stack.map((s) => s.selector), block.selector],
          declarations: block.declarations,
        });
      }
      continue;
    }
    buf += ch;
  }
  return rules;
}

/** Teilt an `sep`, aber nicht innerhalb von Klammern oder Strings. */
function splitTop(text, sep) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === sep && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

function lastTopIndex(text, sep) {
  let idx = -1;
  let pos = 0;
  for (const part of splitTop(text, sep).slice(0, -1)) {
    pos += part.length;
    idx = pos;
    pos += 1;
  }
  return idx;
}

const VAR = /var\(\s*(--[\w-]+)/g;
const COMPOUND = /\.(rh-[a-z-]+)((?:\[[^\]]*\]|::?[\w-]+(?:\((?:[^()]|\([^()]*\))*\))?|\.[\w-]+)*)/g;
const HEX = /#[0-9a-f]{3,8}\b/i;
const COLOR_FN = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
// ponytail: nur white/black; volle Liste der 148 Farbnamen, falls je gebraucht
const COLOR_WORD = /\b(white|black)\b/i;
const DURATION = /(?<![\w-])\d*\.?\d+(ms|s)\b/;
const COMPACT = /data-density=["']?compact/;

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function read(path) {
  return (await exists(path)) ? readFile(path, "utf8") : null;
}

async function list(dir, ext) {
  if (!(await exists(dir))) return [];
  return (await readdir(dir)).filter((f) => f.endsWith(ext)).sort();
}

export async function runChecks(root) {
  const errors = [];
  const warnings = [];
  const pkg = JSON.parse((await read(join(root, "package.json"))) ?? "{}");
  const files = pkg.files ?? [];

  const componentNames = (await list(join(root, "components"), ".css")).map((f) => f.slice(0, -4));
  const cssPaths = [
    "index.css",
    "base.css",
    ...(await list(join(root, "tokens"), ".css")).map((f) => `tokens/${f}`),
    "fonts/fonts.css",
    ...componentNames.map((n) => `components/${n}.css`),
  ];
  const css = {};
  for (const p of cssPaths) {
    const text = await read(join(root, p));
    if (text !== null) css[p] = { text, rules: parseRules(text) };
  }

  const defined = (paths) =>
    new Set(
      paths.flatMap((p) =>
        (css[p]?.rules ?? []).flatMap((r) => r.declarations.map((d) => d.prop)).filter((x) => x.startsWith("--")),
      ),
    );
  const semantic = defined(["tokens/semantic.css"]);
  const everywhere = defined(Object.keys(css));

  for (const [path, { text, rules }] of Object.entries(css)) {
    const isComponent = path.startsWith("components/");
    const stripped = text.replace(/\/\*[\s\S]*?\*\//g, "");

    if (/outline\s*:\s*(none|0)\b/.test(stripped) && !stripped.includes(":focus-visible")) {
      errors.push(`[fokus] ${path}: outline entfernt ohne :focus-visible-Ersatz in derselben Datei`);
    }
    if (/text-transform\s*:\s*uppercase/i.test(stripped)) {
      errors.push(`[versal] ${path}: text-transform: uppercase ist nicht erlaubt`);
    }

    for (const { selectors, declarations } of rules) {
      const where = `${path} (${selectors.at(-1)})`;
      for (const { prop, value } of declarations) {
        for (const [, name] of value.matchAll(VAR)) {
          if (!everywhere.has(name)) errors.push(`[var] ${where}: ${name} ist nirgends definiert`);
          if (isComponent && !name.startsWith("--_") && !semantic.has(name)) {
            errors.push(`[token] ${where}: ${name} ist nicht in tokens/semantic.css definiert`);
          }
        }
        if (isComponent) {
          if (HEX.test(value) || COLOR_FN.test(value) || COLOR_WORD.test(value)) {
            errors.push(`[farbe] ${where}: Farbliteral in „${prop}: ${value}“ — nur semantische Tokens`);
          }
          if (DURATION.test(value)) {
            errors.push(`[dauer] ${where}: feste Dauer in „${prop}: ${value}“ — nur --motion-*`);
          }
          if (value.includes("var(--text-caption") && !selectors.some((s) => COMPACT.test(s))) {
            errors.push(`[caption] ${where}: --text-caption nur unter [data-density="compact"]`);
          }
        }
        if ((isComponent || path === "base.css") && prop === "font-size") {
          const ok =
            /^var\(--text-[\w-]+\)$/.test(value) || value === "inherit" || (path === "base.css" && value === "100%");
          if (!ok) errors.push(`[schrift] ${where}: font-size „${value}“ — nur var(--text-*)`);
        }
      }
    }
  }

  const agents = (await read(join(root, "AGENTS.md"))) ?? "";
  for (const name of componentNames) {
    if (!(await exists(join(root, "components", `${name}.md`)))) {
      errors.push(`[doku] components/${name}.css: components/${name}.md fehlt`);
    }
    if (!agents.includes(`components/${name}.md`)) {
      errors.push(`[doku] AGENTS.md: Komponente ${name} fehlt (Verweis auf components/${name}.md)`);
    }
  }

  // [ton]: In Doku und Pattern-Seiten nur Töne, die die Komponente selbst gestaltet (F7).
  const tones = {};
  for (const { rules } of Object.values(css)) {
    for (const { selectors } of rules) {
      // Ton gehört zur Klasse in derselben Verbindung, auch in :is(…): .rh-a .rh-b[data-tone] zählt für rh-b.
      for (const [, block, compound] of selectors.at(-1).matchAll(COMPOUND)) {
        for (const [, tone] of compound.matchAll(/\[data-tone=["']?([\w-]+)/g)) (tones[block] ??= new Set()).add(tone);
      }
    }
  }
  const pages = [
    ...componentNames.map((n) => `components/${n}.md`),
    ...(await list(join(root, "patterns"), ".html")).map((f) => `patterns/${f}`),
  ];
  for (const page of pages) {
    for (const [tag] of ((await read(join(root, page))) ?? "").matchAll(/<[a-z][^>]*\bdata-tone=[^>]*>/g)) {
      const tone = tag.match(/data-tone=["']([\w-]+)/)?.[1];
      const classes = tag.match(/class=["']([^"']*)/)?.[1].split(/\s+/) ?? [];
      for (const block of classes.filter((c) => tones[c])) {
        if (!tones[block].has(tone)) {
          errors.push(`[ton] ${page}: ${block} kennt data-tone="${tone}" nicht (${[...tones[block]].join(" · ")})`);
        }
      }
    }
  }

  const refs = [];
  for (const [, target] of (css["index.css"]?.text ?? "").matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/g)) {
    refs.push(["index.css", target]);
  }
  for (const [, target] of (css["fonts/fonts.css"]?.text ?? "").matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    refs.push(["fonts/fonts.css", target]);
  }
  for (const [from, target] of refs) {
    const path = normalize(join(dirname(from), target)).replaceAll("\\", "/");
    const packed = files.some((f) => (f.endsWith("/") ? path.startsWith(f) : path === f));
    if (!(await exists(join(root, path)))) errors.push(`[paket] ${from}: ${target} existiert nicht`);
    else if (!packed) errors.push(`[paket] ${from}: ${target} landet nicht im Paket (files in package.json)`);
  }

  return { errors, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { errors, warnings } = await runChecks(root);
  for (const w of warnings) console.warn(`Warnung ${w}`);
  for (const e of errors) console.error(e);
  console.log(errors.length ? `✖ ${errors.length} Fehler` : `✔ pnpm check: keine Fehler (${relative(process.cwd(), root) || "."})`);
  process.exitCode = errors.length ? 1 : 0;
}
