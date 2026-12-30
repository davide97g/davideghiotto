/**
 * Runs after `vite build`, under vite-node: writes one HTML file per page and
 * language to `dist/prerender/<lang>/`, which `vercel.json` rewrites to, plus
 * `dist/404.html`, which Vercel serves with a real 404 status.
 *
 * Each file is the built shell with its own head (`src/lib/pageMeta.ts`) and the
 * page text in a <noscript>, for crawlers that never run JavaScript. The app
 * itself still boots and renders exactly as before.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { LangId } from "../src/context/LanguageContext";
import { bio, featuredProjects, projects } from "../src/data/content";
import { cvMarkdown } from "../src/data/cv";
import { journalPosts, loadPostBody } from "../src/data/journal";
import { loadLegalBody, type LegalDocId } from "../src/data/legal";
import { fillShell, headHtml, LANGS, pages, pageUrl, type PageMeta } from "../src/lib/pageMeta";

const dist = resolve(process.cwd(), "dist");
const shell = readFileSync(resolve(dist, "index.html"), "utf8");

const toHtml = (markdown: string) =>
  renderToStaticMarkup(createElement(Markdown, { remarkPlugins: [remarkGfm] }, markdown));

async function bodyMarkdown(page: PageMeta, lang: LangId): Promise<string> {
  const intro = `# ${page.cardTitle[lang]}\n\n${page.description[lang]}\n\n`;
  if (page.kind === "cv") return cvMarkdown(lang);
  if (page.kind === "post") return intro + (await loadPostBody(page.slug!, lang));
  if (page.kind === "legal") {
    return `# ${page.title[lang]}\n\n${await loadLegalBody(page.slug as LegalDocId, lang)}`;
  }
  if (page.kind === "ral" || page.kind === "prints") return intro;
  return [
    `# ${bio.name}\n\n${page.description[lang]}\n`,
    ...featuredProjects.map((p) => `- [${p.name}](${p.site}): ${p.tagline[lang]}`),
    ...projects.map((p) => `- ${p.link ? `[${p.title}](${p.link})` : p.title}: ${p.description[lang]}`),
    "",
    ...journalPosts.map((p) => `- [${p.title[lang]}](${pageUrl(`/journal/${p.slug}`, lang)}): ${p.excerpt[lang]}`),
    `\n[CV](${pageUrl("/cv", lang)})`,
  ].join("\n");
}

const write = (file: string, html: string) => {
  const target = resolve(dist, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
};

let count = 0;
for (const page of pages) {
  for (const lang of LANGS) {
    const html = fillShell(shell, headHtml(page, lang), lang, toHtml(await bodyMarkdown(page, lang)));
    // Vercel serves index.html before it looks at rewrites, so `/` is always English.
    if (page.kind === "home") {
      if (lang === "en") write("index.html", html);
      else continue;
    } else write(`prerender/${lang}${page.path}.html`, html);
    count++;
  }
}

write("404.html", fillShell(shell, `<title>404 — ${bio.name}</title>\n    <meta name="robots" content="noindex" />`, "en"));
console.log(`prerender: wrote ${count} pages + 404.html`);
