/**
 * Head metadata for every public URL, in both languages.
 *
 * The app is client-rendered, so without this every URL serves the same empty
 * shell and link previews all look like the homepage. `scripts/prerender.ts`
 * writes one HTML file per page and language from this list after `vite build`,
 * and `scripts/generate-og.ts` draws the matching share cards.
 */
import type { LangId } from "@/context/LanguageContext";
import { bio, socials, ui, type Localized } from "@/data/content";
import { cv, cvUi, SITE } from "@/data/cv";
import { journalPosts } from "@/data/journal";
import { legalDocs } from "@/data/legal";

export const LANGS: LangId[] = ["en", "it"];

export type PageKind = "home" | "cv" | "prints" | "ral" | "legal" | "post";

export interface PageMeta {
  kind: PageKind;
  path: string;
  title: Localized;
  description: Localized;
  /** Share card name: `public/og/<card>.<lang>.jpg`. */
  card: string;
  /** What the share card says, when the page title is too dry for it. */
  cardTitle: Localized;
  cardLabel: Localized;
  /** ISO publication date, notes only. */
  date?: string;
  slug?: string;
}

const same = (text: string): Localized => ({ en: text, it: text });
const withName = (title: Localized): Localized => ({
  en: `${title.en} — ${bio.name}`,
  it: `${title.it} — ${bio.name}`,
});

const homeTitle = same(`${bio.name} — Full-Stack Engineer, Frontend Lead, AI-Native`);
const homeCard: Localized = {
  en: ui.hero.headline.en.join(" "),
  it: ui.hero.headline.it.join(" "),
};

const legalDescription: Record<keyof typeof legalDocs, Localized> = {
  privacy: {
    en: "What personal data davideghiotto.it processes, why, and how to exercise your rights.",
    it: "Quali dati personali tratta davideghiotto.it, perché, e come esercitare i tuoi diritti.",
  },
  cookies: {
    en: "Which cookies and local storage davideghiotto.it uses, and how to change your choice.",
    it: "Quali cookie e storage locale usa davideghiotto.it, e come cambiare la tua scelta.",
  },
};

export const pages: PageMeta[] = [
  {
    kind: "home",
    path: "/",
    title: homeTitle,
    description: ui.hero.lead,
    card: "home",
    cardTitle: homeCard,
    cardLabel: ui.hero.eyebrow,
  },
  {
    kind: "cv",
    path: "/cv",
    title: withName(cvUi.docTitle),
    description: {
      en: `The CV of ${cv.name}, full-stack engineer and frontend lead: experience, projects and skills, as a page, a PDF or Markdown.`,
      it: `Il CV di ${cv.name}, full-stack engineer e frontend lead: esperienza, progetti e competenze, come pagina, PDF o Markdown.`,
    },
    card: "cv",
    cardTitle: cvUi.docTitle,
    cardLabel: ui.hero.eyebrow,
  },
  {
    kind: "prints",
    path: "/3d",
    title: withName(ui.prints.label),
    description: ui.prints.lead,
    card: "3d",
    cardTitle: ui.prints.title,
    cardLabel: ui.prints.label,
  },
  {
    kind: "ral",
    path: "/ral",
    title: withName(ui.ral.title),
    description: ui.ral.lead,
    card: "ral",
    cardTitle: ui.ral.title,
    cardLabel: ui.ral.label,
  },
  ...(Object.keys(legalDocs) as (keyof typeof legalDocs)[]).map(
    (id): PageMeta => ({
      kind: "legal",
      path: `/${id}`,
      title: withName(legalDocs[id].title),
      description: legalDescription[id],
      card: "home",
      cardTitle: homeCard,
      cardLabel: ui.hero.eyebrow,
      slug: id,
    })
  ),
  ...journalPosts.map(
    (post): PageMeta => ({
      kind: "post",
      path: `/journal/${post.slug}`,
      title: withName(post.title),
      description: post.excerpt,
      card: `journal-${post.slug}`,
      cardTitle: post.title,
      cardLabel: ui.journal.label,
      date: post.date,
      slug: post.slug,
    })
  ),
];

/** English lives at the bare path; Italian is the `?lang=it` variant. */
export const pageUrl = (path: string, lang: LangId) =>
  `${SITE}${path}${lang === "en" ? "" : `?lang=${lang}`}`;

export const cardPath = (page: PageMeta, lang: LangId) => `/og/${page.card}.${lang}.jpg`;

const person = {
  "@type": "Person",
  "@id": `${SITE}/#person`,
  name: bio.name,
  jobTitle: bio.role.en,
  url: SITE,
  image: `${SITE}/hero-intro-800.jpg`,
  sameAs: socials.map((s) => s.url),
};

export function jsonLd(page: PageMeta, lang: LangId): object | undefined {
  const url = pageUrl(page.path, lang);
  const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
  if (page.kind === "home") {
    return graph(person, {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: bio.name,
      inLanguage: LANGS,
      publisher: { "@id": person["@id"] },
    });
  }
  if (page.kind === "cv") {
    return graph(person, { "@type": "ProfilePage", url, inLanguage: lang, mainEntity: { "@id": person["@id"] } });
  }
  if (page.kind === "post") {
    return graph(person, {
      "@type": "BlogPosting",
      headline: page.cardTitle[lang],
      description: page.description[lang],
      datePublished: page.date,
      inLanguage: lang,
      url,
      mainEntityOfPage: url,
      image: `${SITE}${cardPath(page, lang)}`,
      author: { "@id": person["@id"] },
    });
  }
  return undefined;
}

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The block that replaces everything between the `seo` markers in index.html. */
export function headHtml(page: PageMeta, lang: LangId): string {
  const url = pageUrl(page.path, lang);
  const image = `${SITE}${cardPath(page, lang)}`;
  const title = escapeHtml(page.title[lang]);
  const description = escapeHtml(page.description[lang]);
  const property = (name: string, content: string) => `<meta property="${name}" content="${content}" />`;
  const named = (name: string, content: string) => `<meta name="${name}" content="${content}" />`;
  const data = jsonLd(page, lang);
  return [
    `<title>${title}</title>`,
    named("description", description),
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${pageUrl(page.path, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${pageUrl(page.path, "en")}" />`,
    property("og:site_name", bio.name),
    property("og:title", title),
    property("og:description", description),
    property("og:type", page.kind === "post" ? "article" : "website"),
    property("og:url", url),
    property("og:locale", lang === "it" ? "it_IT" : "en_US"),
    property("og:image", image),
    property("og:image:width", "1200"),
    property("og:image:height", "630"),
    property("og:image:alt", escapeHtml(page.cardTitle[lang])),
    ...(page.date ? [property("article:published_time", page.date)] : []),
    named("twitter:card", "summary_large_image"),
    named("twitter:image", image),
    // `<` escaped so no copy can ever close the script element.
    ...(data ? [`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`] : []),
  ].join("\n    ");
}

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;

/** Fills the built shell: head block, `<html lang>`, and a no-JavaScript body. */
export function fillShell(shell: string, head: string, lang: LangId, body = ""): string {
  if (!SEO_BLOCK.test(shell)) throw new Error("index.html lost its seo:start / seo:end markers");
  return shell
    .replace(SEO_BLOCK, () => head)
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace('<div id="root"></div>', () => `<div id="root"></div>${body ? `\n    <noscript>${body}</noscript>` : ""}`);
}
