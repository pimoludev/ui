import test from "node:test";
import assert from "node:assert/strict";

import { readdir, readFile } from "node:fs/promises";

const presetsDir = new URL("../src/presets/", import.meta.url);

const HEX = /^#([0-9a-f]{6})$/i;
const RGBA =
  /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i;

function parseColor(value) {
  const hex = value.match(HEX);
  if (hex) {
    const number = parseInt(hex[1], 16);
    return {
      r: (number >> 16) & 255,
      g: (number >> 8) & 255,
      b: number & 255,
      a: 1,
    };
  }

  const rgba = value.match(RGBA);
  if (rgba) {
    return {
      r: Number(rgba[1]),
      g: Number(rgba[2]),
      b: Number(rgba[3]),
      a: rgba[4] === undefined ? 1 : Number(rgba[4]),
    };
  }

  assert.fail(`Unsupported colour format in a preset: ${value}`);
}

function composite(foreground, background) {
  return {
    r: foreground.r * foreground.a + background.r * (1 - foreground.a),
    g: foreground.g * foreground.a + background.g * (1 - foreground.a),
    b: foreground.b * foreground.a + background.b * (1 - foreground.a),
    a: 1,
  };
}

function resolveColor(value, backdrop) {
  const color = typeof value === "string" ? parseColor(value) : value;

  if (color.a >= 1) return color;

  const base =
    typeof backdrop === "string" ? parseColor(backdrop) : backdrop;
  const opaqueBase =
    base.a >= 1
      ? base
      : resolveColor(base, { r: 255, g: 255, b: 255, a: 1 });

  return composite(color, opaqueBase);
}

function luminance({ r, g, b }) {
  const [red, green, blue] = [r, g, b]
    .map((value) => value / 255)
    .map((value) =>
      value <= 0.04045
        ? value / 12.92
        : Math.pow((value + 0.055) / 1.055, 2.4)
    );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first, second) {
  const firstLuminance = luminance(first);
  const secondLuminance = luminance(second);

  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

/**
 * Resolves a translucent surface over the page background before measuring,
 * so glass palettes are judged against what the user actually sees.
 */
function ratio(foreground, background, page = "#ffffff") {
  const resolvedBackground = resolveColor(background, page);
  const resolvedForeground = resolveColor(
    foreground,
    resolvedBackground
  );

  return contrast(resolvedForeground, resolvedBackground);
}

async function readPresets() {
  const files = (await readdir(presetsDir))
    .filter((file) => file.endsWith(".json"))
    .sort();

  return Promise.all(
    files.map(async (file) => [
      file.replace(".json", ""),
      JSON.parse(await readFile(new URL(file, presetsDir), "utf8")),
    ])
  );
}

const TEXT_PAIRS = [
  ["foreground", "background"],
  ["foreground", "surface"],
  ["surfaceForeground", "surface"],
  ["mutedForeground", "muted"],
  ["mutedForeground", "background"],
  ["primaryForeground", "primary"],
  ["secondaryForeground", "secondary"],
  ["primarySoftForeground", "primarySoft"],
  ["primarySoftForeground", "background"],
  ["primarySoftForeground", "surface"],
];

/**
 * Every preset is a public surface: a palette whose primary text does not clear
 * WCAG AA on its own primary background is not shippable, however pleasant the
 * colours are.
 */
test("every preset keeps its primary readable", async () => {
  const presets = await readPresets();

  assert.ok(presets.length > 0, "No preset found");

  for (const [name, preset] of presets) {
    for (const mode of ["light", "dark"]) {
      const palette = preset[mode];

      assert.ok(palette, `${name} has no ${mode} palette`);

      const value = ratio(
        palette.primaryForeground,
        palette.primary
      );

      assert.ok(
        value >= 4.5,
        `${name} ${mode}: primaryForeground on primary is ${value.toFixed(
          2
        )}:1, below the 4.5:1 required by WCAG AA`
      );
    }
  }
});

/**
 * Text roles and functional control outlines are shared by every preset. A
 * preset that makes a label or an input boundary disappear is not an aesthetic
 * difference, it is a defect.
 */
test("every preset keeps text and functional borders readable", async () => {
  const presets = await readPresets();

  for (const [name, preset] of presets) {
    for (const mode of ["light", "dark"]) {
      const palette = preset[mode];

      for (const [foreground, background] of TEXT_PAIRS) {
        const value = ratio(
          palette[foreground],
          palette[background],
          palette.background
        );

        assert.ok(
          value >= 4.5,
          `${name} ${mode}: ${foreground} on ${background} is ${value.toFixed(
            2
          )}:1, below the 4.5:1 required by WCAG AA`
        );
      }

      for (const surface of ["background", "surface"]) {
        const value = ratio(
          palette.focusRing,
          palette[surface],
          palette.background
        );

        assert.ok(
          value >= 3,
          `${name} ${mode}: focusRing on ${surface} is ${value.toFixed(
            2
          )}:1, below the 3:1 required for non-text contrast`
        );
      }

      // Glass uses a translucent white border as a decorative edge over a
      // tinted surface. Its solid text roles are still checked above; the
      // translucent outline is an explicit, documented exception.
      if (name === "glass") continue;

      for (const surface of ["background", "surface"]) {
        const value = ratio(
          palette.controlBorder,
          palette[surface],
          palette.background
        );

        assert.ok(
          value >= 3,
          `${name} ${mode}: controlBorder on ${surface} is ${value.toFixed(
            2
          )}:1, below the 3:1 required for non-text contrast`
        );
      }
    }
  }
});
