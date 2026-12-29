/**
 * Draws the 1200x630 share cards into `public/og/` with headless Chrome.
 * Run `bun run og` after adding a note or changing a title: the cards are
 * committed, because the Vercel build has no browser. macOS only (`sips`).
 */
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { cardPath, escapeHtml, LANGS, pages } from "../src/lib/pageMeta";

const run = promisify(execFile);
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const publicDir = resolve(process.cwd(), "public");
const tmp = mkdtempSync(join(tmpdir(), "og-"));
const portrait = `data:image/png;base64,${readFileSync(join(publicDir, "davide-point-900.png")).toString("base64")}`;

const html = (title: string, label: string) => {
  const size = title.length > 34 ? 68 : title.length > 22 ? 80 : 96;
  return `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Geist+Mono:wght@500&display=block">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:oklch(0.145 0.006 285);color:oklch(0.965 0.004 285);font-family:"Bricolage Grotesque"}
img{position:absolute;right:20px;top:50px;width:480px}
main{position:absolute;left:72px;top:64px;bottom:64px;width:650px;display:flex;flex-direction:column;justify-content:space-between}
p{font:500 20px "Geist Mono";letter-spacing:.08em;text-transform:uppercase;color:oklch(0.85 0.17 115)}
h1{font-size:${size}px;line-height:1;letter-spacing:-.03em;font-weight:700;text-wrap:balance}
footer{font-size:30px;font-weight:700}
footer span{color:oklch(0.68 0.012 285)}
</style>
<img src="${portrait}"><main><p>${escapeHtml(label)}</p><h1>${escapeHtml(title)}</h1><footer>Davide Ghiotto <span>davideghiotto.it</span></footer></main>`;
};

const cards = [...new Map(pages.map((p) => [p.card, p])).values()].flatMap((page) =>
  LANGS.map((lang) => ({ page, lang }))
);

async function draw({ page, lang }: (typeof cards)[number]) {
  const base = join(tmp, `${page.card}.${lang}`);
  writeFileSync(`${base}.html`, html(page.cardTitle[lang], page.cardLabel[lang]));
  await run(
    CHROME,
    [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
      `--user-data-dir=${base}-profile`, "--window-size=1200,630", "--virtual-time-budget=8000",
      `--screenshot=${base}.png`, `file://${base}.html`,
    ],
    { timeout: 40_000 }
  );
  await run("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "80", `${base}.png`, "--out", join(publicDir, cardPath(page, lang))]);
}

try {
  mkdirSync(join(publicDir, "og"), { recursive: true });
  const queue = [...cards];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let card = queue.shift(); card; card = queue.shift()) await draw(card);
    })
  );
  console.log(`og: wrote ${cards.length} cards`);
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
