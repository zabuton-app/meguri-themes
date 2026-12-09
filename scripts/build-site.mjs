// Builds the gallery for GitHub Pages into _site/: index.html, made from the
// theme folders, and each theme's .css and screenshots next to it, so the
// Download button saves the file from the same site.
//
// Everything taken from a theme file is escaped: community themes come from
// pull requests.
import fs from "node:fs";
import path from "node:path";
import { headerTag, listThemes, root } from "./themes.mjs";

const OUT = path.join(root, "_site");
const REPO = "https://github.com/zabuton-app/meguri-themes";
const FOLDER_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

// Only regular files are read or published: a symlink committed in place of a
// theme file would otherwise publish whatever it points at on the runner. The
// checks refuse them too; this holds if the build is ever run without them.
function regularFile(file) {
  if (!fs.lstatSync(file).isFile()) {
    throw new Error(`not a regular file: ${path.relative(root, file)}`);
  }
  return file;
}

const themes = listThemes().map((t) => {
  // The checks reject other names; refuse them here too, since the name goes
  // into paths and URLs.
  if (!FOLDER_NAME.test(t.name)) throw new Error(`bad folder name: ${t.name}`);
  const css = fs.readFileSync(regularFile(t.cssPath), "utf8");
  return {
    ...t,
    title: headerTag(css, "name") ?? t.name,
    author: headerTag(css, "author") ?? "",
    description: headerTag(css, "description") ?? "",
  };
});
const byTitle = (a, b) => a.title.localeCompare(b.title);

function card(t) {
  const base = `themes/${t.kind}/${t.name}`;
  const id = `${t.kind}-${t.name}`;
  return `
    <article class="card">
      <input type="radio" name="${id}" id="${id}-dark" value="dark" checked>
      <input type="radio" name="${id}" id="${id}-light" value="light">
      <div class="shots">
        <a class="shot dark" href="${base}/dark.png"><img src="${base}/dark.png" alt="${esc(t.title)}, dark" width="800" height="500" loading="lazy"></a>
        <a class="shot light" href="${base}/light.png"><img src="${base}/light.png" alt="${esc(t.title)}, light" width="800" height="500" loading="lazy"></a>
      </div>
      <div class="body">
        <div class="head">
          <h3>${esc(t.title)}</h3>
          <div class="switch">
            <label for="${id}-dark">Dark</label><label for="${id}-light">Light</label>
          </div>
        </div>
        <p class="desc">${esc(t.description)}</p>
        <p class="by">by ${esc(t.author)}</p>
        <a class="btn" href="${base}/${t.name}.css" download>Download ${esc(t.name)}.css</a>
      </div>
    </article>`;
}

function section(kind, title, intro, empty) {
  const list = themes.filter((t) => t.kind === kind).sort(byTitle);
  return `
  <h2>${title}</h2>
  <p class="intro">${intro}</p>
  ${list.length > 0 ? `<div class="cards">${list.map(card).join("")}\n  </div>` : `<p class="empty">${empty}</p>`}`;
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Meguri Themes</title>
<meta name="description" content="CSS themes for Meguri, the local-first media library: official themes and themes from the community, each with a dark and a light variant.">
<link rel="icon" href="./icon.png">
<style>
  /* Solarized light, like Meguri's download page */
  :root {
    color-scheme: light;
    --bg: #fdf6e3;
    --fg: #586e75;
    --muted: #93a1a1;
    --card: #eee8d5;
    --border: #d9d2bc;
    --accent: #268bd2;
    --accent-fg: #fdf6e3;
  }
  * { box-sizing: border-box; margin: 0; }
  body {
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    background: var(--bg); color: var(--fg);
    line-height: 1.6;
  }
  a { color: var(--accent); }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 3rem 1.25rem 4rem; }
  header { text-align: center; margin-bottom: 2rem; }
  header img.logo { width: 96px; height: 96px; border-radius: 22%; }
  h1 { font-size: 2.2rem; margin-top: .75rem; }
  .tagline { color: var(--muted); font-size: 1.1rem; max-width: 40rem; margin: .5rem auto 0; }
  .steps {
    background: var(--card); border: 1px solid var(--border); border-radius: 12px;
    padding: 1.25rem 1.5rem; max-width: 720px; margin: 0 auto;
  }
  .steps h2 { margin: 0 0 .5rem; }
  .steps ol { padding-left: 1.4rem; }
  .steps li { margin: .2rem 0; }
  h2 { font-size: 1.3rem; margin: 2.5rem 0 .25rem; }
  .intro, .empty { color: var(--muted); margin-bottom: 1rem; }
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 1.25rem; }
  .card {
    background: var(--card); border: 1px solid var(--border);
    border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;
  }
  .card input { position: absolute; opacity: 0; pointer-events: none; }
  .shots { border-bottom: 1px solid var(--border); background: #221a13; }
  .shot { display: block; }
  .shot img { display: block; width: 100%; height: auto; }
  .card:has(input[value="dark"]:checked) .shot.light,
  .card:has(input[value="light"]:checked) .shot.dark { display: none; }
  .body { padding: 1rem 1.1rem 1.1rem; display: flex; flex-direction: column; gap: .35rem; flex: 1; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
  .head h3 { font-size: 1.1rem; }
  .switch { display: flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
  .switch label { padding: .15rem .6rem; font-size: .85rem; cursor: pointer; }
  .card:has(input[value="dark"]:checked) label[for$="-dark"],
  .card:has(input[value="light"]:checked) label[for$="-light"] {
    background: var(--accent); color: var(--accent-fg);
  }
  .card:has(input:focus-visible) .switch { outline: 2px solid var(--accent); outline-offset: 2px; }
  .show-all { display: flex; align-items: center; gap: .6rem; margin-top: 2rem; color: var(--muted); }
  .show-all input { position: absolute; opacity: 0; pointer-events: none; }
  .show-all:has(input[value="dark"]:checked) label[for="all-dark"],
  .show-all:has(input[value="light"]:checked) label[for="all-light"] {
    background: var(--accent); color: var(--accent-fg);
  }
  .show-all:has(input:focus-visible) .switch { outline: 2px solid var(--accent); outline-offset: 2px; }
  .desc { font-size: .95rem; }
  .by { color: var(--muted); font-size: .85rem; }
  .btn {
    display: block; text-align: center; text-decoration: none; margin-top: auto;
    background: var(--accent); color: var(--accent-fg);
    border-radius: 8px; padding: .5rem .9rem; font-weight: 600; font-size: .95rem;
  }
  .btn:hover { filter: brightness(1.08); }
  footer { margin-top: 3.5rem; text-align: center; color: var(--muted); font-size: .9rem; }
  footer a { color: inherit; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <img class="logo" src="./icon.png" alt="Meguri logo">
    <h1>Meguri Themes</h1>
    <p class="tagline">CSS themes for <a href="https://zabuton-app.github.io/meguri/">Meguri</a>.
    Each has a dark and a light variant, picked by Meguri's Light / Dark switch.</p>
  </header>

  <section class="steps">
    <h2>Installing a theme</h2>
    <ol>
      <li>Press <strong>Download</strong> on a theme below.</li>
      <li>In Meguri, open <strong>Settings → General → CSS theme</strong> and press <strong>Open themes folder</strong>.</li>
      <li>Move the file there. It appears in the <strong>Theme</strong> list right away; pick it.</li>
    </ol>
  </section>

  <div class="show-all">
    <span id="all-label">Show every theme in</span>
    <input type="radio" name="all" id="all-dark" value="dark" checked aria-describedby="all-label">
    <input type="radio" name="all" id="all-light" value="light" aria-describedby="all-label">
    <div class="switch">
      <label for="all-dark">Dark</label><label for="all-light">Light</label>
    </div>
  </div>
${section("official", "Official themes", "Made and kept by Zabuton, the makers of Meguri.", "")}
${section(
  "community",
  "Community themes",
  `Made by Meguri users. Each is reviewed before it is added, but it is kept by its author. <a href="${REPO}/blob/main/CONTRIBUTING.md">Add yours</a>.`,
  "None yet.",
)}

  <footer>
    <p><a href="${REPO}">Source on GitHub</a> · MIT License ·
    <a href="${REPO}/blob/main/docs/theme-authoring.md">Make your own</a></p>
  </footer>
</div>
<script>
  // Sets every card's own switch, so each card can still be switched after.
  for (const all of document.querySelectorAll('input[name="all"]')) {
    all.addEventListener("change", () => {
      for (const r of document.querySelectorAll('.card input[value="' + all.value + '"]')) {
        r.checked = true;
      }
    });
  }
</script>
</body>
</html>
`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), html);
fs.copyFileSync(path.join(root, "site/icon.png"), path.join(OUT, "icon.png"));
for (const t of themes) {
  const dest = path.join(OUT, "themes", t.kind, t.name);
  fs.mkdirSync(dest, { recursive: true });
  for (const file of [`${t.name}.css`, "dark.png", "light.png"]) {
    fs.copyFileSync(regularFile(path.join(t.dir, file)), path.join(dest, file));
  }
}
console.log(`built ${themes.length} themes into ${path.relative(root, OUT)}/`);
