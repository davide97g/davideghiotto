#!/usr/bin/env node
/**
 * Prints `/cv` to `public/cv/Davide-Ghiotto-CV-{EN,IT}.pdf` with headless Chrome.
 *
 * The PDF is the print layout of the page itself (`CvPaper` + the `@media print`
 * rules in `src/index.css`), so the download can never disagree with the site.
 * Run through `bun run cv:pdf`, which rebuilds `dist/` first; this script then
 * serves it with `vite preview` and points Chrome at `/cv?lang=…`.
 *
 * Chrome: `CHROME_PATH`, else the default macOS install. A throwaway profile
 * keeps it from touching a browser that is already open.
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = 4319;
const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

if (!existsSync(CHROME)) {
  console.error(`cv:pdf: Chrome not found at ${CHROME} — set CHROME_PATH`);
  process.exit(1);
}
if (!existsSync(join(root, "dist/index.html"))) {
  console.error("cv:pdf: dist/ is missing — run `bun run cv:pdf`, which builds first");
  process.exit(1);
}

const run = (cmd, args) =>
  new Promise((done, fail) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => (err += d));
    child.on("exit", (code) => (code === 0 ? done() : fail(new Error(`${cmd} exited ${code}\n${err}`))));
  });

const preview = spawn(
  join(root, "node_modules/.bin/vite"),
  ["preview", "--port", String(PORT), "--strictPort"],
  { cwd: root, stdio: "ignore" }
);

const base = `http://localhost:${PORT}`;

try {
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {
      /* not up yet */
    }
    if (i > 60) throw new Error("vite preview did not start");
    await new Promise((r) => setTimeout(r, 250));
  }

  mkdirSync(join(root, "public/cv"), { recursive: true });
  for (const lang of ["en", "it"]) {
    // A fresh profile per language: a reused one keeps the last run state.
    const profile = mkdtempSync(join(tmpdir(), "cv-pdf-"));
    const out = join(root, `public/cv/Davide-Ghiotto-CV-${lang.toUpperCase()}.pdf`);
    await run(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--hide-scrollbars",
      `--user-data-dir=${profile}`,
      "--no-pdf-header-footer",
      // Fonts come from Google Fonts and the page transition is CSS: give both time.
      "--virtual-time-budget=15000",
      "--run-all-compositor-stages-before-draw",
      `--print-to-pdf=${out}`,
      `${base}/cv?lang=${lang}`,
    ]).finally(() => rmSync(profile, { recursive: true, force: true }));
    console.log(`cv:pdf: ${out.replace(`${root}/`, "")} (${Math.round(statSync(out).size / 1024)} KB)`);
  }
} finally {
  preview.kill();
}
