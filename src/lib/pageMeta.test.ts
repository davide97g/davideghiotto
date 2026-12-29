import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cardPath, fillShell, headHtml, LANGS, pages, pageUrl } from "./pageMeta";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const cases = pages.flatMap((page) => LANGS.map((lang) => ({ page, lang, name: `${page.path} ${lang}` })));

describe("page metadata", () => {
  it.each(cases)("$name has its own head and a committed share card", ({ page, lang }) => {
    const html = fillShell(read("index.html"), headHtml(page, lang), lang, "<p>body</p>");
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelectorAll("title")).toHaveLength(1);
    expect(doc.title).toBe(page.title[lang]);
    expect(doc.documentElement.lang).toBe(lang);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(pageUrl(page.path, lang));
    expect(doc.querySelectorAll('meta[property="og:image"]')).toHaveLength(1);
    expect(html).toContain("<noscript><p>body</p></noscript>");
    const data = doc.querySelector('script[type="application/ld+json"]');
    if (data) expect(() => JSON.parse(data.textContent ?? "")).not.toThrow();
    expect(existsSync(resolve(process.cwd(), `public${cardPath(page, lang)}`)), "run `bun run og`").toBe(true);
  });

  it("lists exactly the sitemap urls", () => {
    const locs = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(pages.map((p) => pageUrl(p.path, "en")).sort()).toEqual(locs.sort());
  });

  it("has a vercel rewrite for every page, and no catch-all hiding 404s", () => {
    const { rewrites } = JSON.parse(read("vercel.json")) as { rewrites: { source: string }[] };
    const sources = rewrites.map((r) => r.source);
    expect(sources).not.toContain("/(.*)");
    const single = sources.find((s) => s.startsWith("/:page("))!;
    for (const page of pages.filter((p) => p.kind !== "home" && p.kind !== "post")) {
      expect(single.match(/\((.+)\)/)![1].split("|")).toContain(page.path.slice(1));
    }
    expect(sources).toContain("/journal/:slug");
  });
});
