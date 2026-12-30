# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **bun**, and `bun.lockb` is the only lockfile — install with `bun install`, not
`npm install`, which would drop a competing `package-lock.json` beside it. The `bun run <script>`
and `npm run <script>` forms are interchangeable for the scripts below; only installs differ.

Note `bun install` blocks `@swc/core`'s postinstall as untrusted. That is fine — the platform binary
arrives as an optional dependency and the build works without it.

- `bun run dev` — Vite dev server on port `8080` (host `::`, HMR overlay disabled in `vite.config.ts`).
- `bun run build` — production build to `dist/`.
- `bun run build:dev` — build with `mode=development` (keeps the `lovable-tagger` plugin enabled).
- `bun run lint` — ESLint over the whole repo (flat config in `eslint.config.js`; `dist` ignored, `@typescript-eslint/no-unused-vars` is off).
- `bun run test` — Vitest single run (jsdom env, setup at `src/test/setup.ts`).
- `bun run test:watch` — Vitest watch mode.
- Run one test file: `bunx vitest run src/path/to/file.test.ts` (or `... -t "case name"` to filter by test name).
- `bun run fetch:youtube` — regenerates the `videos` array in `src/data/youtube.ts` from the channel RSS feed.
- `bun run fetch:prints` — regenerates `src/data/prints.snapshot.json`, the static fallback of the 3D section (set `GITHUB_TOKEN` to lift the 60/hour limit).
- `bun run sitemap` — regenerates `public/sitemap.xml` from `src/data/journal.ts` (`scripts/generate-sitemap.mjs`). `build` and `build:dev` run it first, so the committed file only goes stale if a note is added without building; `src/data/sitemap.test.ts` catches that.
- `bun run cv:files` — regenerates `public/cv.md`, `cv.it.md`, `cv.json`, `llms.txt` and `me.txt` (the full LLM brief) from the site data (also run by `build`).
- `bun run cv:pdf` — rebuilds and prints `/cv` to `public/cv/Davide-Ghiotto-CV-{EN,IT}.pdf` with headless Chrome.
- `bun run preview` — preview the production build.

`@` resolves to `src/` (configured in both `vite.config.ts` and `vitest.config.ts`).

## Architecture

Personal portfolio (Vite + React 18 + TypeScript + Tailwind v4), dark only: near-black page,
off-white type and controls, Geist everywhere, and **one loud thing** — liquid violet/cyan/green
ribbons moving around the portrait in the hero, and once more in the footer. Everything else stays
quiet and still, so it reads fast.

The site used to wear duck/ui with GSAP, Lenis, a WebGL backdrop, pinned sections, marquees and
scroll reveals. All of it was removed on purpose (December 2026) because the content was hard to
find. **Do not bring back scroll-driven motion, reveal wrappers, section numbers, monospace labels
or decorative markers.**

### Design tokens and components

- Tokens are at the top of `src/index.css`. `--ground` is the plum-grey under the hero and footer,
  `--live` the green status dot and focus ring, `--gutter` the page margin, `--edge` the margin that
  lines a full-bleed block up with the centred content column.
- `src/components/ui/*` began as duck/ui components (`components.json` still points at the registry)
  and is owned code here: the tokens restyle it, call sites do not. `HoloButton` is the button,
  `variant="primary"` is off-white. `RalGate` is the reference form: errors live in the field.
- Colour comes from the ribbons and from the content (screenshots, posters), never from chrome.

### The liquid ribbons (`src/lib/liquid/`)

- `liquid.ts` is a dependency-free WebGL2 renderer (~5 KB gzip, its own chunk, loaded by
  `src/components/LiquidCanvas.tsx` when the canvas comes near the viewport). `shaders.ts` holds the
  GLSL, `scenes.ts` the ribbon paths of the hero and the footer.
- **The paths are tuned to this one photo**: a point with `z > 0` passes in front of the portrait,
  `z < 0` behind, using the alpha in `public/portrait-mask.webp` (left half luminance, right half
  alpha, same crop as `portrait-{800,1400}.webp`). A new portrait needs a new mask and new points.
- `.hero-art` is a real square element; the renderer reads its box, so CSS alone moves the portrait
  and the ribbons together.
- The loop stops off screen, the pixel ratio is capped at 1.5 and drops on slow machines, reduced
  motion draws one still frame, and without WebGL2 the page is the same minus the ribbons.

### Bilingual copy layer

- `src/context/LanguageContext.tsx` exposes `LangId = "en" | "it"` via `useLanguage()`, mirrored to
  `?lang=` in the URL, persisted to `localStorage`, and falling back to `navigator.language`. It also
  sets `<html lang>`.
- All copy lives in `src/data/content.ts` as `Localized<T> = Record<LangId, T>` values, read through
  the `t()` helper from `useLanguage()` (`t(ui.hero.lead)`). `src/data/content.test.ts` walks the
  whole tree and fails if any localized entry is missing a language, so adding English-only copy
  breaks the suite by design.

### Content and sections

- `src/pages/Index.tsx` composes `src/components/home/`: `Hero` (with the `Nav`), `NowStrip`,
  `WorkSection` (`#work`), `VideoSection` (`#channel`), `ManifestoSection`, `NotesSection`
  (`#journal`), then `Footer` (`#contact`). The nav lists exactly those stops plus the CV; it has no
  drawer, and on phones the links take a second row.
- `src/data/content.ts` holds `bio`, `ui` (all chrome strings), `principles`, `featuredProjects`,
  `projects`, `experiences`, `covers`, `socials`. Featured projects are the large cards, current ones
  first: the first also fills the "on the bench" cell, and spans the row when the count is odd.
  `repo` and `trailers` may be missing (Mirage is private: say no more than stillsun.world does).
  `projects` are one line each. Every project has a `blurb` (what the home shows) and `areas` (what the filter
  uses). The longer `tagline`, `description` and `features` feed the crawler copy and `me.txt`.
- **`socials` is the one link set**: footer, journal platforms and JSON-LD read it.
- **YouTube data is live, with a static fallback.** `services/ral-gate` refreshes a snapshot every
  15 min and serves `GET /v1/youtube`; `useChannelData()` (`src/lib/youtubeLive.ts`) merges it over
  `src/data/youtube.ts`, the copy the bundle ships. Refresh that copy with `bun run fetch:youtube`.
  The base URL is `VITE_RAL_API_URL` via `src/lib/api.ts`.
- Project shots are 1400 wide, `public/shot-*.avif` + `.jpg`. Encode AVIF with ffmpeg
  (`-c:v libsvtav1 -crf 32 -preset 4 -pix_fmt yuv420p -f avif`, even dimensions), not `sips`, whose
  files paint blank in Chrome. libsvtav1 cannot encode alpha: cut-outs are WebP.
- `scripts/cutout.swift` cuts a person out of a photo with macOS Vision.
- `src/components/ScrollManager.tsx` handles `#hash` targets and scroll-to-top on route changes.

### 3D prints

- `/3d` (`src/pages/Prints.tsx`, linked from the hardware rows on the home) renders the GitHub repos tagged with the
  **`3d-printing` topic** — nothing else is scanned. Opting a project in means adding the topic and
  committing its `.stl` / `.3mf` files; the site picks them up at runtime.
- Discovery is `src/lib/printsGithub.ts`: one `GET /users/davide97g/repos` (filtered on `topics`),
  then one recursive git tree per tagged repo. Models are fetched from `raw.githubusercontent.com`,
  which is CORS-open and not rate limited. An optional **`3d.json`** at the repo root sets `title`,
  a localized `summary`, `paths` (folder or file prefixes to include) and per-file `name` / `color`
  (a `#rrggbb` filament hex); without it every model in the tree is listed under the repo name and
  description. The file is pure (types-only imports, `fetch` injected) because
  `scripts/fetch-prints.mjs` runs it under Node type stripping.
- No backend in the loop, unlike YouTube: GitHub sends CORS headers. `usePrints()`
  (`src/lib/printsLive.ts`) calls GitHub from the browser, caches the result in `sessionStorage` for
  15 min so reloads do not spend the unauthenticated 60/hour, and falls back to
  `src/data/prints.snapshot.json` on any failure. A live answer of zero repos is trusted: the empty
  state (`EmptyPond` pointing at the topic) is what an untagged account looks like.
- The viewer is three.js, **lazy**: `src/components/prints/printScene.ts` is its own ~150 KB gzip
  chunk, imported when the viewer comes within 600px of the viewport. Never import three anywhere
  else. One renderer per viewer, reused across parts; it renders only while the canvas intersects
  the viewport, and under reduced motion there is no loop at all (a frame per orbit change, no
  auto-rotate, no reveal).
- Loading plays a "print" reveal: a clipping plane rises from the bed and a back-face twin of the
  mesh paints the cut face lime. The camera fit holds the circle the footprint sweeps under
  auto-rotate, in both fields of view — fitting the axis-aligned box crops wide parts mid-turn on a
  phone. Zoom and pan are off and the canvas keeps `touch-action:
  pan-y` so a vertical swipe still scrolls the page.
- Files over 12 MB wait for a click. Prefer plain STL exports over sliced Bambu plates: a plate
  3MF carries the G-code and thumbnails (the keybordy caps plate is 1.1 MB zipped for 38k
  triangles). Bambu project 3MFs with `3D/Objects/*.model` sub-models load fine.
- Empty, loading, error and "no WebGL" states use **`StateSticker`** (`src/components/StateSticker.tsx`):
  six die-cut stickers of the logo character — `empty`, `loading`, `error`, `success`, `notfound`,
  `offline` — in `public/stickers/` as 640 px WebP with alpha plus a 320 px PNG fallback. They were
  generated as one set with Codex image generation (`codex exec --enable image_generation
  --image=<logo> < prompt`); the prompt is `drafts/stickers/PROMPT.md` and the 1254 px masters
  beside it are git-ignored. Reuse a sticker for a new state rather than drawing an icon, and
  regenerate the whole set from that prompt if a new state is needed, so the six stay one voice.
  `NotFound` wears `notfound`. AVIF is not an option here: libsvtav1 cannot encode alpha.
- The filament swatches are the four Bambu PLA Basic spools from
  `~/personal/projects/bambulab/filament-pla-basic.md` (`filaments` in `src/data/prints.ts`);
  `--primary` is hardcoded as `#CBDA42` in the scene, since a three `Color` cannot read an oklch token.

### The journal

- `src/data/journal.ts` owns everything journal: `journalPosts` (slug, ISO date, localized
  title/excerpt, tags, and the `video` id the note quotes), `journalPlatforms`, and the body
  loaders. Post bodies are markdown at `src/content/journal/<slug>.<lang>.md`, pulled in by a
  **non-eager** `import.meta.glob(… "?raw")` — they must stay lazy, since the landing page never
  renders one and eager loading put every body in the main chunk. `loadPostBody` is therefore async
  and `readingMinutes` takes the loaded body, not a slug.
- `src/pages/JournalPost.tsx` is the `/journal/:slug` route, lazy-imported in `App.tsx` so
  react-markdown (~160 KB) stays out of the landing chunk. It renders the body with
  `react-markdown` + `remark-gfm` (the notes lean on GFM tables) inside `DuckProse`, sets
  `document.title`, and falls back to an in-page 404 for an
  unknown slug.
- Long-form copy is **`@duck/duck-prose`**, unrestyled — the 68ch measure, the scale, the spacing,
  the headings, the links, the code, the lists, the rules, the tables and the captions all come from
  it. The noir half that used to sit in the override layer (muted body, lime-underlined links, square
  lime bullets, a drawn code chip, fully ruled tables) is gone; only two structural fixes remain, the
  table scroll below and the `lg`-and-up image breakout. `@tailwindcss/typography` never fit and stays
  removed.
- **`.duck-prose table` sets `display: block; overflow-x: auto` and must keep doing so.** The duck
  rule puts the scroll on a `.duck-prose-scroll` wrapper, and markdown emits a bare `<table>` with
  nothing to hang that class on — without the override a wide table widens the whole page.
- Adding a note: two markdown files (`.en.md` and `.it.md`) plus one `journalPosts` entry, then `bun run og`
  for its share cards.
  `src/data/journal.test.ts` fails if a language file is missing or thin, if a `[TK` marker survives,
  or if any `@ HH:MM:SS](…&t=Ns)` deep link disagrees with its label — the notes quote the streams by
  timestamp, so a mislabelled link silently misattributes a quote. `src/pages/JournalPost.test.tsx`
  renders the real route and asserts the markdown, both languages and the 404 path.
- Drafts (LinkedIn cuts, unresolved `[TK]`s, cross-post copy) live in `drafts/journal/` and are not
  shipped — only `src/content/journal/` is.

### Stylesheet

- **Tailwind v4, no config file.** `src/index.css` is the single source of truth. Tokens hold complete
  colours: use the `/opacity` modifier or `color-mix()`, never `hsl(var(--x))`.
- Defaults meant to be overridable go in `:where()`, so a utility class can beat them.
- **No apostrophes in CSS comments.** The Tailwind parser treats one as a string delimiter and
  swallows the rules that follow.

### The CV (`/cv`)

- **`src/data/cv.ts` is the one source** — ported from the Overleaf LaTeX CV, bilingual, and
  pure (type-only imports) because `scripts/generate-cv-files.mjs` loads it under Node type
  stripping. Edit the CV there and nowhere else.
- It is read four ways: the `/cv` page (`src/pages/Cv.tsx`, a "Human" / "Agent" reader switch —
  the agent reader shows the Markdown and JSON Resume an LLM takes); the machine copies
  `public/cv.md`, `cv.it.md`, `cv.json` (JSON Resume) and `llms.txt`, regenerated by
  `bun run cv:files` and by every build; the PDFs; and the "Ask an AI" card, which opens
  claude.ai / chatgpt.com with `?q=` holding the whole CV plus a pasted job description. Nothing
  is posted anywhere — no backend in that loop.
- **The PDFs are the page's print layout.** `CvPaper` is `hidden print:block`, styled by the
  `@media print` block at the end of `src/index.css` (its own light palette — the duck tokens are
  dark). `bun run cv:pdf` builds, serves `dist/` with `vite preview` and prints `/cv?lang=en|it`
  with headless Chrome into `public/cv/Davide-Ghiotto-CV-{EN,IT}.pdf` (`CHROME_PATH` overrides
  the macOS default). **Re-run it after editing `cv.ts`** — the PDFs are committed, and only the
  text copies regenerate on build. Keep the paper to two A4 pages, one column of real text, so
  ATS parsers read it straight.
- **`/me.txt` is the LLM brief** the "Ask an AI" prompt links to (and `llms.txt` lists first):
  links, the CV, every project in `content.ts` except the ones dropped from the CV (`HIDDEN` in
  `src/lib/meText.ts`), the latest videos and every journal note in full, English. Built by
  `scripts/generate-me.ts` under **vite-node** — it needs `@/` and the journal `import.meta.glob`,
  which plain Node cannot resolve. `cv:files` runs both generators; `src/lib/meText.test.ts`
  fails when the committed file drifts.
- Years of experience are counted from `careerStart` to `updated`, not to today, so the generated
  files stay deterministic: bump `updated` when revising. `src/data/cv.test.ts` fails if the
  committed copies drift from the data, if a language is missing, or if a PDF is absent.

### Routes

`src/App.tsx` wraps everything in `QueryClientProvider` → `QuackToastProvider` → `BrowserRouter` →
`LanguageProvider` → `ConsentProvider`. Routes: `/` (`pages/Index.tsx`), `/journal/:slug`, `/ral`, `/3d`, `/cv`,
`/privacy`, `/cookies`, and `*` (`pages/NotFound.tsx`).

### Deployment

There is **no SPA catch-all**. `bun run build` ends with `scripts/prerender.ts` (vite-node), which
writes the built shell once per page and language to `dist/prerender/<lang>/`, each with its own
title, description, canonical, share card and JSON-LD, plus the page text in a `<noscript>` for
crawlers that run no JavaScript. `vercel.json` rewrites the public URLs to those files (`?lang=it`
picks the Italian one) and anything else gets `dist/404.html` with a real 404 status. `/` is always
the English head, because Vercel serves `index.html` before it reads the rewrites.

- `src/lib/pageMeta.ts` is the one list of public pages. **A new route needs an entry there and a
  rewrite in `vercel.json`**, or it 404s in production while working in dev;
  `src/lib/pageMeta.test.ts` checks the list against the rewrites and the sitemap.
- English is the canonical bare URL, Italian is `?lang=it`; the sitemap follows the same rule.
- The card background is `scripts/assets/og-hero.jpg`, a 1440x900 shot of the hero without copy.
- Share cards are `public/og/<card>.<lang>.jpg`, drawn by `bun run og` (headless Chrome + `sips`,
  macOS only) and committed. **Run it after adding a note or changing a title.** The test only
  catches a missing card, not a stale one.

The `lovable-tagger` Vite plugin only
runs in development mode (filtered out in `vite.config.ts` for production builds).
