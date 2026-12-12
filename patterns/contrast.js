// Farb- und Kontrastfunktionen für Pattern-Library und Tests.
// Der Browser rechnet OKLCH, color-mix und Gamut selbst um; wir lesen nur das Ergebnis.
// Farben sind [r, g, b, a] mit r/g/b 0–255 und a 0–1.

let ctx;

/** Beliebige CSS-Farbe → [r, g, b, a], so wie der Browser sie malt (sRGB). */
export function toRgba(cssColor) {
  ctx ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#0000";
  ctx.fillStyle = cssColor;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  // getImageData liefert bei Transparenz vormultiplizierte, gerundete Werte zurückgerechnet;
  // für a = 0 ist die Farbe bedeutungslos.
  return [r, g, b, Math.round((a / 255) * 1000) / 1000];
}

/** Wert eines Farb-Tokens im aktuellen Theme. */
export function tokenColor(name) {
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  probe.hidden = true;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return toRgba(color);
}

/** `fg` mit seiner Deckkraft über `bg` gelegt. */
export function composite(fg, bg) {
  const a = fg[3] ?? 1;
  return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(1);
}

const linear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

export function relativeLuminance([r, g, b]) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG-Kontrast; Transparenz von `fg` wird über `bg` verrechnet. */
export function contrastRatio(fg, bg) {
  const [hi, lo] = [relativeLuminance(composite(fg, bg)), relativeLuminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function oklab([r, g, b]) {
  const [R, G, B] = [r, g, b].map(linear);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Euklidischer Abstand in OKLab. */
export function deltaEOklab(a, b) {
  const [x, y] = [oklab(a), oklab(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}
