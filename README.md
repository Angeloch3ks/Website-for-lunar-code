# Lunar Code — website

Static marketing site for the Lunar Code editor, served by GitHub Pages from `main` (no build step).

| File | What it is |
| --- | --- |
| `index.html` | All page content. English text is in the markup, Russian in `data-ru` / `data-ru-*` attributes next to it. |
| `js/config.js` | **The editor's repository URL** (`REPO_URL`). Download, Releases, Issues and the `git clone` command are built from it. |
| `js/site.js` | Language switch (auto RU for `ru*` browsers, manual choice saved in `localStorage` as `lc-lang`), copy button, scroll reveal, moon-phase indicator. |
| `css/site.css` | Styles. Motion is off for `prefers-reduced-motion: reduce`. |
| `lunar-code-preview.webp`, `-960.webp`, `.png` | App screenshot (WebP for modern browsers, PNG fallback). |
| `og-image.jpg` | 1200×630 link preview image. |

Adding a string: write the English text in the element and put the Russian in `data-ru="…"` on the same element
(`data-ru-aria`, `data-ru-alt`, `data-ru-content` translate `aria-label`, `alt` and meta `content`).

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
