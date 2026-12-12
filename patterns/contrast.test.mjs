import { test } from "node:test";
import assert from "node:assert/strict";
import { contrastRatio, deltaEOklab } from "./contrast.js";

const near = (actual, expected, tol) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${actual} ist nicht ${expected} ± ${tol}`);

test("Weiß auf Schwarz ist 21:1", () => near(contrastRatio([255, 255, 255, 1], [0, 0, 0, 1]), 21, 0.01));

test("#888 auf Weiß ist 3,54:1", () => near(contrastRatio([0x88, 0x88, 0x88, 1], [255, 255, 255, 1]), 3.54, 0.01));

test("halbtransparentes Schwarz wird über der Fläche verrechnet", () =>
  near(
    contrastRatio([0, 0, 0, 0.5], [255, 255, 255, 1]),
    contrastRatio([128, 128, 128, 1], [255, 255, 255, 1]),
    0.05,
  ));

test("ΔE OKLab zwischen Ziegel und Karmin", () =>
  near(deltaEOklab([0xb8, 0x40, 0x20, 1], [0x99, 0x1b, 0x1b, 1]), 0.096, 0.002));
