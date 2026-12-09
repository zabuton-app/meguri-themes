# Contributing a theme

Thank you for sharing your theme. Community themes are added by pull request.

## What goes in

Add one folder under `themes/community/`, named after your theme in lower case
with hyphens (for example `themes/community/autumn-leaves/`). It holds:

- `<folder name>.css`: the theme, for example `autumn-leaves.css`
- `dark.png` and `light.png`: a screenshot of Meguri with each variant

Then add a row for it to the **Community themes** table in `README.md`, in
alphabetical order, and remove the "None yet" line if yours is the first.

Pull requests change `themes/community/` and `README.md` only. The official
themes are kept by the maintainers.

## The theme file

Start the file with a comment that names the theme and you, and says in a
few words what it looks like:

```css
/*
 * @name Autumn Leaves
 * @author Your Name or GitHub handle
 * @description Red and gold leaves on warm paper
 */
```

Meguri shows `@name` in its **Theme** list, and the
[gallery](https://zabuton-app.github.io/meguri-themes/) shows all three.

The theme must:

- Have a dark and a light variant: the `--c-*` colors in an
  `html[data-appearance="dark"]` block and an `html[data-appearance="light"]`
  block
- Meet the contrast minimums in
  [Theming](https://github.com/zabuton-app/meguri/blob/main/docs/theming.md).
  CI checks every pair and names the ones that fall short
- Fetch nothing: no `@import`, and images and fonts only as `data:` URIs.
  Meguri blocks anything else, so the theme would show without them
- Stay under 1 MiB, and each screenshot under 1 MiB

[Making a Meguri theme](docs/theme-authoring.md) explains how to build one,
from a plain recolor to a scene with animation, and the traps to avoid.

Use the variables and the `data-slot` hooks that the Theming page documents.
They keep working across Meguri updates. A rule that reaches anything else (a
utility class, an element without a `data-slot`) may break when Meguri
changes; if you use one, say so in a comment next to it.

## Screenshots

Take them in Meguri with your theme picked, once with a dark built-in theme
under it and once with a light one, at a window of about 1600 × 1000. Show a
file list, not a dialog. Use media you have the right to share.

## Checking it

Run the same checks as CI (Node.js 22 or later, nothing to install):

```bash
npm test
```

## License

You keep the copyright of your theme and screenshots. By opening a pull
request, you agree that:

- They are released under the [MIT License](LICENSE) of this repository
- The maintainers may edit, adapt or remove them, for example to keep a theme
  working when Meguri changes, and you will not assert your moral rights as
  an author (such as the right to the integrity of the work) against those
  changes. The `@author` line keeps your name on the theme

Do not submit anything you made from another person's work without their
permission.
