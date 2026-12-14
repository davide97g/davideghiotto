import type { LangId } from "@/context/LanguageContext";
import {
  cv,
  cvUi,
  formatMonth,
  formatPeriod,
  markdownPath,
  profileParagraphs,
  SITE,
} from "@/data/cv";

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * The CV as paper: the layout `window.print()` and the PDF generator see.
 *
 * Hidden on screen and shown only under `@media print`, with its own light
 * palette in the `.cv-paper` rules of `src/index.css` — the dark duck tokens do
 * not belong on A4. One column, real text, no images: an ATS parser reads the
 * PDF Chrome makes from it top to bottom without guessing at columns.
 */
export default function CvPaper({ lang }: { lang: LangId }) {
  const s = cvUi.sections;
  const c = cv.contacts;

  return (
    <article className="cv-paper hidden print:block" lang={lang}>
      <header className="cv-paper-head">
        <div>
          <h1>{cv.name}</h1>
          <p className="cv-paper-role">{cv.role[lang]}</p>
          <p className="cv-paper-tagline">{cv.tagline[lang]}</p>
        </div>
        <ul className="cv-paper-contacts">
          <li>
            <a href={`mailto:${c.email}`}>{c.email}</a>
          </li>
          <li>
            <a href={c.linkedin}>{bare(c.linkedin)}</a>
          </li>
          <li>
            <a href={c.github}>{bare(c.github)}</a>
          </li>
          <li>
            <a href={`${SITE}/cv`}>{bare(SITE)}/cv</a>
          </li>
          <li>{cv.location[lang]}</li>
        </ul>
      </header>

      <section>
        <h2>{s.profile[lang]}</h2>
        {profileParagraphs(lang).map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>

      <section>
        <h2>{s.ai[lang]}</h2>
        <p>
          <strong>{cvUi.aiTools[lang]}:</strong> {cv.ai.tools.join(", ")}.
        </p>
        <ul>
          {cv.ai.practices[lang].map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{s.experience[lang]}</h2>
        {cv.experience.map((job) => (
          <div key={job.company} className="cv-paper-entry">
            <div className="cv-paper-entry-head">
              <h3>
                {job.role[lang]} <span>· {job.company}</span>
              </h3>
              <span className="cv-paper-period">{formatPeriod(job.start, job.end, lang)}</span>
            </div>
            <ul>
              {job.highlights[lang].map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <p className="cv-paper-tags">{job.tags.join(" · ")}</p>
          </div>
        ))}
      </section>

      <section>
        <h2>{s.projects[lang]}</h2>
        {cv.projects.map((p) => (
          <div key={p.name} className="cv-paper-entry">
            <div className="cv-paper-entry-head">
              <h3>
                {p.name} <span>· {p.tagline[lang]}</span>
              </h3>
              <span className="cv-paper-period">
                {p.kind[lang]} · {formatPeriod(p.start, p.end, lang)}
              </span>
            </div>
            {/* Two pages hold six projects only as one paragraph each: the bullets
                stay on the page and in the Markdown copy. */}
            <p>{p.summary[lang]}</p>
            <p className="cv-paper-tags">
              {p.links.map((l, i) => (
                <span key={l.url}>
                  {i > 0 && " · "}
                  <a href={l.url}>{bare(l.url)}</a>
                </span>
              ))}
            </p>
          </div>
        ))}
      </section>

      <div className="cv-paper-cols">
        <section>
          <h2>{s.skills[lang]}</h2>
          <dl className="cv-paper-skills">
            {cv.skills.map((g) => (
              <div key={g.name.en}>
                <dt>{g.name[lang]}</dt>
                <dd>{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div>
          <section>
            <h2>{s.education[lang]}</h2>
            {cv.education.map((e) => (
              <div key={e.degree.en} className="cv-paper-edu">
                <h3>{e.degree[lang]}</h3>
                <p>
                  {e.school[lang]} · {e.start}–{e.end} · <strong>{e.score[lang]}</strong>
                </p>
              </div>
            ))}
          </section>
          <section>
            <h2>{s.languages[lang]}</h2>
            {cv.languages.map((l) => (
              <p key={l.name.en}>
                <strong>{l.name[lang]}:</strong> {l.level[lang]}
              </p>
            ))}
          </section>
        </div>
      </div>

      <footer className="cv-paper-foot">
        {cvUi.updated[lang]} {formatMonth(cv.updated, lang)} · {bare(SITE)}/cv ·{" "}
        {cvUi.llmCopy[lang]}: {bare(SITE)}
        {markdownPath(lang)}
      </footer>
    </article>
  );
}
