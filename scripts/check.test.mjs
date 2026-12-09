// Checks every theme under themes/official/ and themes/community/: the files
// a theme folder must hold, the header comment, the size, that it fetches
// nothing, and that each variant meets the contrast minimums Meguri corrects
// its built-in schemes to (FLOORS in Meguri's src/themes/derive.ts). A CSS
// theme is applied as written, so nothing in the app would catch a theme
// below them. Run with `npm test`; it needs nothing but Node.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KINDS = ["official", "community"];
const MAX_CSS_BYTES = 1024 * 1024;
const MAX_PNG_BYTES = 1024 * 1024;
const FOLDER_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Copied from Meguri (src/themes/color.ts and src/themes/derive.ts): keep in
// step when the app's floors change.
const FLOORS = {
  border: 1.5,
  borderStrong: 3,
  overlay: [1.25, 1.15],
  hover: 1.35,
  muted: [4.5, 4],
  fg: 4.5,
  brightFg: 4.5,
  textOnRaised: 4.5,
  accentText: 4.5,
};

function luminance(hex) {
  const lin = (v) =>
    v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  const [r, g, b] = [1, 3, 5].map((i) =>
    lin(parseInt(hex.slice(i, i + 2), 16) / 255),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// [foreground, background, minimum]. Every accent is held to 4.5 against bg,
// stricter than the app's built-in accent2 floor, since a theme may use any
// of them as text.
const PAIRS = [
  ["fg", "bg", FLOORS.fg],
  ["fg", "surface", FLOORS.fg],
  ["bright-fg", "bg", FLOORS.brightFg],
  ["muted", "bg", FLOORS.muted[0]],
  ["muted", "surface", FLOORS.muted[1]],
  ["fg", "overlay", FLOORS.textOnRaised],
  ["bright-fg", "hover", FLOORS.textOnRaised],
  ["border", "bg", FLOORS.border],
  ["border", "surface", FLOORS.border],
  ["border-strong", "bg", FLOORS.borderStrong],
  ["border-strong", "surface", FLOORS.borderStrong],
  ["overlay", "bg", FLOORS.overlay[0]],
  ["overlay", "surface", FLOORS.overlay[1]],
  ["hover", "surface", FLOORS.hover],
  // Text on a primary fill is drawn in --c-bg.
  ["bg", "primary", FLOORS.accentText],
  ...[
    "primary",
    "error",
    "warn",
    "success",
    "info",
    "accent2",
    "secondary-accent",
  ].map((accent) => [accent, "bg", FLOORS.accentText]),
];

/** The --c-* hex values declared in each html[data-appearance="..."] block. */
function palettes(css) {
  const out = new Map();
  const block = /html\[data-appearance="(\w+)"\]\s*\{([^}]*)\}/g;
  for (const [, appearance, body] of css.matchAll(block)) {
    const palette = {};
    for (const [, name, hex] of body.matchAll(
      /--c-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g,
    )) {
      palette[name] = hex;
    }
    out.set(appearance, palette);
  }
  return out;
}

/** A tag such as @name from the comment at the top of the file. */
function headerTag(css, tag) {
  const comment = /^\s*\/\*([\s\S]*?)\*\//.exec(css);
  const value = comment && new RegExp(`@${tag}[ \\t]+([^\\r\\n]+)`).exec(comment[1]);
  return value?.[1].replace(/\*+\s*$/, "").trim() || null;
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");

const themes = KINDS.flatMap((kind) => {
  const dir = path.join(root, "themes", kind);
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({ kind, name: e.name, dir: path.join(dir, e.name) }));
});

it("finds the official themes", () => {
  assert.ok(themes.some((t) => t.kind === "official"));
});

for (const { kind, name, dir } of themes) {
  describe(`themes/${kind}/${name}`, () => {
    const cssPath = path.join(dir, `${name}.css`);

    it("has a lowercase, hyphenated folder name", () => {
      assert.match(name, FOLDER_NAME);
    });

    it(`holds ${name}.css, dark.png and light.png`, () => {
      for (const file of [`${name}.css`, "dark.png", "light.png"]) {
        assert.ok(fs.existsSync(path.join(dir, file)), `${file} is missing`);
      }
    });

    it("keeps its files under 1 MiB each", () => {
      for (const file of fs.readdirSync(dir)) {
        const max = file.endsWith(".png") ? MAX_PNG_BYTES : MAX_CSS_BYTES;
        assert.ok(
          fs.statSync(path.join(dir, file)).size <= max,
          `${file} is over 1 MiB`,
        );
      }
    });

    it("is listed in README.md", () => {
      assert.ok(
        readme.includes(`themes/${kind}/${name}/`),
        `README.md does not link themes/${kind}/${name}/`,
      );
    });

    if (!fs.existsSync(cssPath)) return;
    const css = fs.readFileSync(cssPath, "utf8");

    it("names itself and its author in the header comment", () => {
      assert.ok(headerTag(css, "name"), "no @name");
      assert.ok(headerTag(css, "author"), "no @author");
    });

    it("fetches nothing: no @import, and url() only with data:", () => {
      assert.doesNotMatch(css, /@import\b/i);
      // A courtesy check, so a theme does not ship with parts that never
      // load: it reads the text, not parsed CSS, and CSS escapes can slip
      // past it. What stops a theme from fetching anything is Meguri's
      // Content Security Policy, which allows only the app itself and data:.
      // Drop the data: URIs first: an inline SVG has url(#id) references of
      // its own.
      const rest = css.replace(
        /url\(\s*(?:"data:[^"]*"|'data:[^']*'|data:[^)]*)\s*\)/gi,
        "",
      );
      for (const [found] of rest.matchAll(/url\([^)]*\)/gi)) {
        assert.fail(`${found.slice(0, 60)} points outside the file`);
      }
    });

    const found = palettes(css);

    it("has a dark and a light variant", () => {
      assert.deepEqual([...found.keys()].sort(), ["dark", "light"]);
    });

    for (const appearance of ["dark", "light"]) {
      const palette = found.get(appearance) ?? {};
      for (const [fg, bg, min] of PAIRS) {
        it(`${appearance}: ${fg} on ${bg} reaches ${min}:1`, () => {
          assert.ok(palette[fg], `--c-${fg} is not declared`);
          assert.ok(palette[bg], `--c-${bg} is not declared`);
          const ratio = contrastRatio(palette[fg], palette[bg]);
          assert.ok(ratio >= min, `${ratio.toFixed(2)}:1`);
        });
      }
    }
  });
}
