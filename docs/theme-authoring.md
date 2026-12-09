# Making a Meguri theme

This guide explains how to make a CSS theme for
[Meguri](https://github.com/zabuton-app/meguri), from a plain recolor to a
theme with a scene and animation like the official ones. It is written so
that a person, or an AI assistant given this file, can make a theme that
passes the checks of this repository without reading anything else.

What a contributed theme must contain, and how it is reviewed and licensed,
is in [CONTRIBUTING.md](../CONTRIBUTING.md). The source of truth for what
Meguri lets a theme rely on is Meguri's own
[Theming Meguri with CSS](https://github.com/zabuton-app/meguri/blob/main/docs/theming.md).
This guide summarizes it; where the two differ, that page wins.

## Contents

- [What a theme is](#what-a-theme-is)
- [The files](#the-files)
- [What a theme may rely on](#what-a-theme-may-rely-on)
- [The palette](#the-palette)
- [Recipes](#recipes)
- [Images and fonts](#images-and-fonts)
- [What to leave alone](#what-to-leave-alone)
- [Traps](#traps)
- [Checking a theme](#checking-a-theme)
- [Screenshots](#screenshots)
- [Before opening a pull request](#before-opening-a-pull-request)

## What a theme is

A theme is one `.css` file. The user puts it in Meguri's themes folder
(**Settings → General → CSS theme → Open themes folder**) and picks it in the
**Theme** list. Saving the file applies it right away, which makes it easy to
work on a theme while Meguri is open.

Meguri stacks three layers, the higher one winning at equal specificity:

1. A built-in theme (gruvbox, solarized, ...), which declares the colors on
   `html[data-theme="<id>"]`
2. The CSS theme
3. The user's own `custom.css`

The user's **Light / Dark** choice picks a built-in theme with that
appearance, and Meguri sets `data-appearance="dark"` or `"light"` on `<html>`.
A theme reacts to it by declaring each variant on
`html[data-appearance="dark"]` and `html[data-appearance="light"]`. Those
selectors are as specific as the built-in theme's, and the CSS theme comes
later, so its values win.

## The files

A theme lives in a folder named after it, in lower case with hyphens:

```text
themes/community/autumn-leaves/
├─ autumn-leaves.css    the theme, named like the folder
├─ dark.png             Meguri with the dark variant
└─ light.png            Meguri with the light variant
```

Official themes, kept by the maintainers, go in `themes/official/` instead.
Each theme is also a row in the matching table of `README.md`, in
alphabetical order.

Limits, checked by CI:

- The CSS and each screenshot at most 1 MiB
- Only regular files in the folder (no symlinks)

The file starts with a comment holding three tags. Meguri shows `@name` in
its list, and the gallery shows all three:

```css
/*
 * @name Autumn Leaves
 * @author Your Name or GitHub handle
 * @description Red and gold leaves on warm paper
 *
 * Anything else you want to say about the theme.
 */
```

Keep `@description` to a few words: it is the "Look" column of the README and
the line under the name in the gallery.

## What a theme may rely on

Meguri promises to keep these working, and calls out any change to them in
its release notes:

- The `--c-*` color variables
- The `data-slot` attributes listed below
- `data-appearance` on `<html>`
- `aria-current="true"` on the focused item of the grid and the list, and
  `data-selected` on a selected one

Anything else (Tailwind class names, the DOM structure, attributes of the UI
library, elements without a `data-slot`) may change in any release. A theme
may still use it, but must say so in a comment next to the rule, so that a
maintainer knows where to look when Meguri changes. See
[Reaching past the public API](#reaching-past-the-public-api).

### Parts

| `data-slot`        | Part                                                |
| ------------------ | --------------------------------------------------- |
| `title-bar`        | Title bar across the top                            |
| `workspace-rail`   | Side rail with the workspaces, on the left          |
| `content-panel`    | The rounded panel the screens sit in                |
| `home-header`      | Path, search and toolbar, inside the title bar      |
| `filter-bar`       | Filters, at the top of the file list                |
| `search-trigger`   | The search field in the title bar                   |
| `status-bar`       | Footer at the bottom of the panel (26px tall)       |
| `audio-player-bar` | Audio player, above the footer while one is playing |
| `media-card`       | A file in the grid                                  |
| `media-row`        | A file in the list                                  |
| `folder-card`      | A folder in the grid                                |
| `folder-row`       | A folder in the list                                |
| `modal-panel`      | Full-size windows (settings, file details, ...)     |

The title bar and the rail are one **frame** around the content panel. The
frame also fills the corners the panel's rounding leaves and a thin strip
right of and below the panel. Its color is `--c-chrome`.

The content panel is **unpainted**: the file list shows the page (`body`)
through it. This is what lets a theme put a scene behind the files.

## The palette

### The variables

Every color in Meguri comes from these. Declare all of them, in both
variants:

| Variable               | Used for                                        |
| ---------------------- | ----------------------------------------------- |
| `--c-bg`               | Window background; text on a `--c-primary` fill |
| `--c-surface`          | Raised panels, cards, menus                     |
| `--c-overlay`          | Placeholders, chips, row hover                  |
| `--c-hover`            | Highlighted item in menus and lists             |
| `--c-border`           | Hairline separators                             |
| `--c-border-strong`    | Form control outlines, meaningful borders       |
| `--c-muted`            | Secondary text and idle icons                   |
| `--c-secondary-fg`     | Tertiary text                                   |
| `--c-fg`               | Body text                                       |
| `--c-bright-fg`        | Headings and the strongest text                 |
| `--c-highlight`        | Highlights                                      |
| `--c-primary`          | Main accent: buttons, switches, focus rings     |
| `--c-accent2`          | Second accent (icons)                           |
| `--c-secondary-accent` | Third accent                                    |
| `--c-info`             | Informational accents                           |
| `--c-success`          | Success                                         |
| `--c-warn`             | Warnings                                        |
| `--c-error`            | Errors and destructive actions                  |
| `--c-special`          | Rarely used accent                              |
| `--c-chrome`           | The frame (optional; see below)                 |

Text drawn on a `--c-primary` fill (a pressed button, a badge) uses
`--c-bg`, so a light `--c-primary` needs a dark `--c-bg` and the other way
around. This is why the light variant of a yellow theme cannot use yellow
as its primary.

### How to declare it

Write each variant as one block, every value a six-digit hex color:

```css
html[data-appearance="dark"] {
  --c-bg: #1c1c1e;
  --c-surface: #242427;
  /* ... every variable ... */
}

html[data-appearance="light"] {
  --c-bg: #fafafa;
  --c-surface: #f0f0f2;
  /* ... every variable ... */
}
```

The contrast check reads only these two blocks, and only six-digit hex
values in them (`#1c1c1e`, not `#111`, `rgb()` or `var()`). Write each of
the two selectors **once**: the check keeps only the last block for each
variant, so a second `html[data-appearance="light"] { ... }` further down
hides the palette above it and every pair fails as "not declared". Variables
of your own that differ by variant (`--my-wave: url(...)`) go inside the same
block as the palette; rules for parts go under other selectors.

A paired phone also takes its colors from the resolved `--c-*` values, so
each must resolve to a color (hex, `rgb()`, `hsl()`, `oklch()`,
`color-mix()`, ...), never a gradient or an image.

### Contrast

Meguri corrects its built-in themes for contrast, but applies a CSS theme as
written, so CI checks the same pairs. It is a little stricter than the app:
every accent must reach 4.5 against `--c-bg`, since a theme may use any of
them as text. Each pair must reach the ratio in both variants:

| Foreground                                                                   | Background       | Minimum |
| ---------------------------------------------------------------------------- | ---------------- | ------- |
| `fg`                                                                         | `bg`, `surface`  | 4.5     |
| `bright-fg`                                                                  | `bg`             | 4.5     |
| `muted`                                                                      | `bg`             | 4.5     |
| `muted`                                                                      | `surface`        | 4       |
| `fg`                                                                         | `overlay`        | 4.5     |
| `bright-fg`                                                                  | `hover`          | 4.5     |
| `border`                                                                     | `bg`, `surface`  | 1.5     |
| `border-strong`                                                              | `bg`, `surface`  | 3       |
| `overlay`                                                                    | `bg`             | 1.25    |
| `overlay`                                                                    | `surface`        | 1.15    |
| `hover`                                                                      | `surface`        | 1.35    |
| `bg` (text)                                                                  | `primary` (fill) | 4.5     |
| `primary`, `error`, `warn`, `success`, `info`, `accent2`, `secondary-accent` | `bg`             | 4.5     |

The ratio is the WCAG contrast ratio of the two colors. A quick way to tune
a palette is to start from an official theme that passes, change one color
at a time, and run `npm test`, which prints the ratio of every pair that
falls short.

Pairs people often miss:

- `border` and `overlay` against `surface`: a light palette with a near-white
  surface needs darker borders and overlays than they look like they need
- `muted` against `surface`: muted text sits on cards too
- `bg` on `primary`: see above

## Recipes

Each recipe names the official theme that uses it, so you can read a
working example in `themes/official/`.

### A plain recolor

Only the two palette blocks. The frame takes its color from the palette:
`--c-surface` with 12% of `--c-fg`. Start here; everything below is
optional. Every official theme begins with these two blocks; OLED's are the
simplest to read, though OLED goes on to restyle the frame and the bars.

### A flat frame

Make the frame the same color as the window, set apart by a hairline only:

```css
html[data-appearance] {
  --c-chrome: var(--c-bg);
}
```

To draw a line between the frame and the content, give the content panel a
border color. A border on the title bar or the rail is straight and runs
past the panel's rounded corner:

```css
[data-slot="content-panel"] {
  border: 2px solid var(--c-border-strong);
}
```

OLED makes the frame flat and keeps the panel's default hairline
(`--c-border`); High Contrast makes it flat and draws the 2px line above.

### A colored frame

Paint the frame in a strong color and make everything on it readable by
redefining the palette **inside** the title bar and the rail. Variables
cascade, so the icons, fields, hover states and the selected workspace's
marker all follow, without styling each element:

```css
html[data-appearance="light"] {
  /* ... the palette ... */
  --c-chrome: #e5484d;
}

html[data-appearance="light"]
  :is([data-slot="workspace-rail"], [data-slot="title-bar"]) {
  --c-bg: #e5484d; /* the frame's own color */
  --c-surface: #ca3f44; /* fields: a little darker */
  --c-overlay: #b3383c;
  --c-hover: #e96266;
  --c-border: #ec767a;
  --c-border-strong: #f19a9d;
  --c-muted: #fbe4e4; /* idle icons, the path */
  --c-secondary-fg: #fdf2f3;
  --c-fg: #ffffff;
  --c-bright-fg: #ffffff;
  --c-primary: #ffffff; /* the selected workspace's marker */
}
```

Repeat for the dark variant. On a light frame color (yellow, pastel), use
dark ink instead of white. The checks do not read these blocks, so check
the text on the frame yourself: aim for 4.5:1 for `--c-fg` and 3:1 for
`--c-muted` against the frame color. See Red, Blue, Green, Yellow and
Cyberpunk.

### A scene behind the files

The content panel is unpainted, so a background on `body` shows behind the
file list, between the cards. Pin it to the window with `fixed` so it stays
put while the list scrolls:

```css
html[data-appearance] body {
  background:
    var(--my-trees) left bottom 26px / 260px 110px repeat-x fixed,
    var(--my-sky) fixed;
}
```

`bottom 26px` lifts something to about the top of the footer, as Sky's trees
do; adjust it by eye. Put the background on
`body`, as the official themes do: Meguri sets `<html>`'s own background
color at startup, and `body` is where scenes are known to work. See Sky and
Fuji.

A theme with a scene usually wants the frame in a matching solid color
(`--c-chrome`), and lighter cards so the files read against the scene.

### Something that moves

Animate a pseudo-element of `body` that sits behind the app, and move it
with `transform` only. The compositor then moves it without repainting the
page, and a theme that animates all day costs next to nothing:

```css
html[data-appearance] body {
  /* Its own stacking context, so the layer below (z-index: -1) is drawn
     above this background and still behind the app. */
  isolation: isolate;
}

html[data-appearance] body::before {
  content: "";
  position: fixed;
  left: 0;
  top: -300px; /* one tile above the window */
  z-index: -1;
  width: 100%;
  height: calc(100% + 300px);
  background: var(--my-flakes) 0 0 / 300px 300px;
  animation: my-fall 18s linear infinite;
  pointer-events: none;
}

@keyframes my-fall {
  to {
    transform: translateY(300px); /* exactly one tile: a seamless loop */
  }
}

@media (prefers-reduced-motion: reduce) {
  html[data-appearance] body::before {
    animation: none;
  }
}
```

Rules for motion:

- Move by exactly one repeat of the pattern, so the loop has no seam. For a
  diagonal `repeating-linear-gradient` at 135deg with a period of `P`, that
  is `P × √2` along the x axis.
- `body::before` and `body::after` give two layers; at different speeds and
  sizes they give depth.
- Always stop the animation under `prefers-reduced-motion: reduce`.
- Do not animate `background-position`, `filter`, or anything but
  `transform` and `opacity` on a layer this large: those repaint the window
  on every frame.

See Snow and Rainbow.

### The frame as part of the scene

To show one picture or gradient across the frame and the corners around the
panel, clear the frame's color below `<html>` and paint the content panel
yourself:

```css
html[data-appearance] body {
  --c-chrome: rgb(0 0 0 / 0);
}

[data-slot="content-panel"] {
  background-color: var(--c-bg);
  box-shadow: none;
}
```

`--c-chrome` on `<html>` stays a solid color, which is what a paired phone
reads. This reaches past the public API (Meguri's docs ask themes to leave
the panel's background and shadow alone), so say so in a comment. See
Rainbow.

### Decorating a part

Any part can take a background, a border, a pseudo-element:

- A pattern on the footer: `[data-slot="status-bar"] { background: ... }`
  (Fuji's waves)
- Something standing on the footer, the whole width of the window: give
  `status-bar` and `audio-player-bar` `position: relative` and draw a
  `::before` with `bottom: 100%`. Hide the footer's one while the player bar
  is open:
  `[data-slot="content-panel"]:has([data-slot="audio-player-bar"]) [data-slot="status-bar"]::before { content: none; }`
  (Snow's snowdrift)
- A picture in the rail's empty middle, with the longhand properties so the
  rail keeps its `--c-chrome` color. The `background` shorthand would reset
  the color too, and the rail would turn see-through:

  ```css
  [data-slot="workspace-rail"] {
    background-image: var(--my-snowman);
    background-position: center bottom 168px;
    background-size: 48px 64px;
    background-repeat: no-repeat;
  }
  ```

  Keep it above the buttons at the rail's bottom, and away from icons of the
  same color, which it would hide. Workspace icons may still cover it when
  there are many (Snow's snowman)

- Cards: radius, a `filter: drop-shadow(...)` instead of `box-shadow`, an
  `outline` for the focused one (Candy, Cyberpunk)

### Reaching past the public API

Some looks need a selector Meguri does not promise, for example a button by
its utility class. Use one only when the public API cannot do it, keep it
narrow, and comment it:

```css
/* Not public API: buttons carry no data-slot, so this picks the framed ones
   by their utility classes. It may need updating when the app's markup
   changes. */
[data-slot="title-bar"] button[class~="bg-surface"] {
  background-color: #f4f8fc;
}
```

See Sky and Candy.

## Images and fonts

Meguri makes no network requests for a theme. Its Content Security Policy
blocks `@import` and `url()` pointing at other hosts; it allows only the app
itself, its own media server on `127.0.0.1`, and `data:`. A theme shared
here must hold everything it shows: CI refuses any `url()` that is not
`data:`.

### SVG

Most official artwork is SVG written by hand or by a script, embedded as a
`data:` URI. Put it in a variable once and use it from rules. A variable
that differs by variant goes inside that variant's palette block (see
[How to declare it](#how-to-declare-it)); one shared by both can go on
`html[data-appearance]`:

```css
html[data-appearance="light"] {
  --c-bg: #eef3f8;
  /* ... the rest of the palette ... */
  --my-snowman: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='160'%3E...%3C/svg%3E");
}
```

Percent-encode the SVG before embedding it. At the very least:

| Character  | Write       | Why                                                              |
| ---------- | ----------- | ---------------------------------------------------------------- |
| `#`        | `%23`       | Starts a URL fragment: the image is cut off there, with no error |
| `"`        | `%22`       | Ends the `url("...")` string (or use `'` inside the SVG)         |
| `<` `>`    | `%3C` `%3E` | Safer in every parser                                            |
| `%`        | `%25`       | Starts an escape                                                 |
| line break | remove      | Not allowed inside a CSS string                                  |

`encodeURIComponent` in JavaScript, or `urllib.parse.quote(svg, safe=" =:/'.,-()")`
in Python, does this. Keep colors in the SVG as
`fill='%23c8434b'`, or name them (`fill='white'`).

Other SVG tips:

- Give the root `width`, `height` and `viewBox`, and size it in CSS with
  `background-size`.
- For a pattern that repeats, draw each shape that crosses an edge a second
  time on the opposite edge, so the tiles join without a seam.
- `<defs>` with `<use href='%23f'/>` keeps repeated shapes small.
- One SVG per variant when the colors differ: a `data:` URI cannot read CSS
  variables.

### Raster images

A PNG, JPEG or WebP is embedded as base64, which grows it by about a third:

```css
--my-photo: url("data:image/webp;base64,UklGR...");
```

Keep the whole theme under 1 MiB: prefer SVG and small WebP, and size
images to what is shown.

### Fonts

Use a font installed on the system by name, or embed one:

```css
@font-face {
  font-family: "My Font";
  src: url("data:font/woff2;base64,...") format("woff2");
}
html[data-theme] body {
  font-family: "My Font", sans-serif;
}
```

Think twice before changing the font: Meguri is used in many languages, and
a font without Japanese, Korean or Chinese glyphs falls back character by
character. The official themes leave the font alone. An embedded font must
allow redistribution.

## What to leave alone

These show the user what is focused and selected. If a theme overrides them,
selection can become invisible:

- `box-shadow` on any item: it is the focus ring
- The border color and background of `media-card`, and the border color of
  `folder-card`: they show selection
- The background of `media-row` and `folder-row`: it shows selection

To restyle them anyway, leave selected items out with `:not([data-selected])`.
Radius, spacing, `outline` and `filter` are free to change, which is why
the official themes mark the focused item with an `outline` and add shadows
with `filter: drop-shadow()`.

Also leave alone:

- The content panel's `background` and `box-shadow`, unless you take over
  the frame as in [The frame as part of the scene](#the-frame-as-part-of-the-scene)
- `position` and `z-index` of the app's own elements, beyond what the
  recipes above do
- Anything that hides a control: a theme must keep every button usable

## Traps

| Symptom                                             | Cause and fix                                                                                                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An embedded image does not show, or shows cut off   | An unescaped `#` (or `"`) in the `data:` URI. Percent-encode it                                                                                            |
| A `body::before` layer with `z-index: -1` is hidden | `body` paints `--c-bg` over it. Give `body` `isolation: isolate`, or `background: none` and paint the scene on the layer itself                            |
| CI says a variable is not declared                  | It is missing from the `html[data-appearance="..."]` block, is not six-digit hex, or a second block with the same selector comes later and hides the first |
| CI says `url(...) points outside the file`          | A `url()` that is not `data:`. Embed the file                                                                                                              |
| The theme flickers or the fan spins up              | An animation on something other than `transform` or `opacity`, or a `filter` on a moving layer                                                             |
| A gradient frame shows a solid color on the phone   | Expected: `--c-chrome` on `<html>` must be a color, which the phone uses                                                                                   |

## Checking a theme

Run the checks CI runs, with Node.js 22 or later and nothing to install:

```bash
npm test
```

They check, for every theme:

- The folder name, and that it holds `<name>.css`, `dark.png` and
  `light.png`, all regular files of 1 MiB at most
- The `@name`, `@author` and `@description` tags
- That it is listed in `README.md`
- No `@import`, and no `url()` but `data:`
- Both palette blocks, and every contrast pair above

Then look at it in Meguri, in both variants:

- The file list in the grid and in the list view, a folder, the settings,
  the file details
- A focused and a selected file, in the grid and the list
- Text on every colored surface, including the frame
- With the system's reduced motion on, if the theme animates

## Screenshots

Take `dark.png` and `light.png` in Meguri with the theme picked: once with a
dark built-in theme under it and once with a light one, at a window of about
1600 × 1000, showing a file list rather than a dialog. Use media you have the
right to share.

Maintainers with a checkout of Meguri can take both with its capture tool,
which opens a 1280 × 800 window on a throwaway profile and saves each shot
800 pixels wide, as the official screenshots are. It needs the demo media
first (or `MEGURI_DEMO_MEDIA` pointing at a folder of media):

```bash
# in the meguri repository
npm run build
node tools/demo-capture/fetch-media.mjs
node tools/demo-capture/shoot-css-themes.mjs ../meguri-themes/themes/official <name>
```

On Linux, keep the windows off your screen by running the last command as
`MEGURI_FORCE_X11=1 xvfb-run -a -s "-screen 0 1920x1200x24" node ...`.

## Before opening a pull request

- [ ] The folder, the three files and the README row are in place
- [ ] `npm test` passes
- [ ] Both variants look right in Meguri, and selection is visible
- [ ] Animation stops under reduced motion
- [ ] Every rule that reaches past the public API has a comment saying so
- [ ] Everything in the theme is yours, or you may share it under the MIT
      License (see [CONTRIBUTING.md](../CONTRIBUTING.md#license))
