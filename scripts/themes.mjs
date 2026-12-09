// Reads the theme folders: shared by the checks and the site build.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

/** The kinds of themes, in the order the README and the site show them. */
export const KINDS = ["official", "community"];

/** Every theme folder: { kind, name, dir, cssPath }. */
export function listThemes() {
  return KINDS.flatMap((kind) => {
    const dir = path.join(root, "themes", kind);
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => ({
        kind,
        name: e.name,
        dir: path.join(dir, e.name),
        cssPath: path.join(dir, e.name, `${e.name}.css`),
      }));
  });
}

/** A tag such as @name from the comment at the top of the file, or null. */
export function headerTag(css, tag) {
  const comment = /^\s*\/\*([\s\S]*?)\*\//.exec(css);
  const value =
    comment && new RegExp(`@${tag}[ \\t]+([^\\r\\n]+)`).exec(comment[1]);
  return value?.[1].replace(/\*+\s*$/, "").trim() || null;
}
