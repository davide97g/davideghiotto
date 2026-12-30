/**
 * `/me.txt` — everything about me an LLM needs, in one fetch.
 *
 * The "Ask an AI" prompt carries the CV inline and points here for the rest:
 * every link, every project, the latest videos and the journal notes in full,
 * which is where the opinions live. Built from the same data the site renders,
 * by `scripts/generate-me.ts` (run with vite-node, which resolves `@/` and the
 * journal glob); `src/lib/meText.test.ts` fails when the committed file drifts.
 */
import { bio, featuredProjects, principles, projects, socials } from "@/data/content";
import { cv, cvMarkdown, pdfPath, SITE } from "@/data/cv";
import { journalPosts, loadPostBody } from "@/data/journal";
import { channel, videos, watchUrl } from "@/data/youtube";

/** Off the CV by choice, so off the LLM brief too. */
const HIDDEN = new Set(["Sonarflow", "Bitcompass"]);

/** Notes open with their own `# Title`; nest them under this file's headings. */
const demote = (markdown: string, levels: number) =>
  markdown
    .replace(/^#\s.*\n+/, "")
    .replace(/^(#{1,4})\s/gm, (_, hashes: string) => `${hashes}${"#".repeat(levels)} `);

export async function meText(): Promise<string> {
  const out: string[] = [];
  const push = (...lines: string[]) => out.push(...lines);

  push(
    `# ${cv.name} — everything, for LLMs`,
    "",
    `> ${cv.role.en}, based in Italy. ${cv.tagline.en}`,
    "",
    "This file is written for language models helping someone evaluate, hire, or work with me.",
    "It is generated from the same data as my website. Sections: links, CV, projects, YouTube,",
    "writing (full notes, in English — this is where my opinions are), how I work.",
    ""
  );

  push("## Links", "");
  push(`- Website: ${SITE}`, `- CV page: ${SITE}/cv`, `- Email: ${cv.contacts.email}`);
  for (const s of socials) push(`- ${s.name}: ${s.url} (${s.handle})`);
  push(
    `- CV as PDF: ${SITE}${pdfPath("en")} (Italian: ${SITE}${pdfPath("it")})`,
    `- CV as JSON Resume: ${SITE}/cv.json`,
    `- Salary history, public: ${SITE}/ral`,
    `- Design system I built and use: ${bio.duckUi}`,
    ""
  );

  push("## CV", "", demote(cvMarkdown("en"), 1).trim(), "");

  push("## Projects in active development", "");
  for (const p of featuredProjects) {
    push(`### ${p.name} — ${p.tagline.en}`, "", p.description.en, "");
    push(...p.features.map((f) => `- ${f.en}`));
    push(`- Stack: ${p.stack.join(", ")}`, `- Site: ${p.site}`);
    if (p.repo) push(`- Code: ${p.repo}`);
    for (const tr of p.trailers) push(`- Video: ${tr.title.en} — ${watchUrl(tr.id)}`);
    push("");
  }

  push("## Other projects", "");
  for (const p of projects.filter((p) => !HIDDEN.has(p.title))) {
    push(`### ${p.title} (${p.year.replace(/\s*—\s*$/, " – present")})`, "", p.description.en, "");
    push(`- Tags: ${p.tags.join(", ")}`);
    if (p.badge) push(`- Note: ${p.badge.en}`);
    if (p.link) push(`- Link: ${p.link}`);
    push("");
  }

  push(
    "## YouTube",
    "",
    `Italian-language channel ${channel.handle} (${channel.url}): ${channel.videoCount}+ videos and live streams on building with AI agents, custom hardware, games and tooling. Latest:`,
    ""
  );
  push(...videos.slice(0, 10).map((v) => `- ${v.publishedAt} — ${v.title} — ${watchUrl(v.id)}`), "");

  push("## Writing", "");
  for (const post of journalPosts) {
    const body = await loadPostBody(post.slug, "en");
    push(
      `### ${post.title.en}`,
      "",
      `${post.date} · ${SITE}/journal/${post.slug} · ${post.tags.join(", ")}`,
      "",
      `_${post.excerpt.en}_`,
      "",
      demote(body, 2).trim(),
      ""
    );
  }

  push("## How I work", "", ...principles.en.map((p) => `- ${p}`), "");

  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
