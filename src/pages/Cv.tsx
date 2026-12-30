import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CvAgentView from "@/components/cv/CvAgentView";
import CvAskAi from "@/components/cv/CvAskAi";
import CvPaper from "@/components/cv/CvPaper";
import { useLanguage } from "@/context/LanguageContext";
import {
  cv,
  cvUi,
  formatMonth,
  formatPeriod,
  pdfPath,
  profileParagraphs,
  yearsOfExperience,
} from "@/data/cv";
import { trackEvent, trackOutbound } from "@/lib/analytics";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Download,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  User,
  Youtube,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HoloBadge } from "@/components/ui/holo-badge";
import { HoloButton } from "@/components/ui/holo-button";
import { StickerCard } from "@/components/ui/sticker-card";

type Reader = "human" | "agent";

/** Section heading over a rule. */
function Marker({ label }: { label: string }) {
  return (
    <div>
      <div
        data-slot="cv-marker"
        className="flex items-center gap-3 border-b border-border pb-4"
      >
        <h2 className="text-lg font-semibold tracking-tight">{label}</h2>
      </div>
    </div>
  );
}

/**
 * `/cv` — the CV, readable three ways from one source (`src/data/cv.ts`):
 * a page for people, an "Agent" reader with the Markdown / JSON Resume an LLM
 * takes, and a PDF made by Chrome from the print layout (`CvPaper`).
 */
export default function Cv() {
  const { lang, t } = useLanguage();
  const [reader, setReader] = useState<Reader>("human");
  const other = lang === "en" ? "it" : "en";
  const s = cvUi.sections;


  useEffect(() => {
    document.title = `${t(cvUi.docTitle)} — ${cv.name}`;
    return () => {
      document.title = `${cv.name} — Full-Stack Engineer, Frontend Lead, AI-Native`;
    };
  }, [t, lang]);

  const switchReader = (next: Reader) => {
    if (next === reader) return;
    setReader(next);
    trackEvent("cv_reader", { reader: next });
  };

  const stats = [
    { value: `${yearsOfExperience()}+`, label: cvUi.stats.years },
    { value: "5", label: cvUi.stats.team },
    { value: String(cv.experience.length), label: cvUi.stats.companies },
    {
      value: `${cv.education.filter((e) => e.score.en.includes("cum laude")).length}×`,
      label: cvUi.stats.honors,
    },
  ];

  const contacts = [
    { id: "email", icon: Mail, label: cv.contacts.email, url: `mailto:${cv.contacts.email}` },
    { id: "linkedin", icon: Linkedin, label: "/in/davide-ghiotto", url: cv.contacts.linkedin },
    { id: "github", icon: Github, label: "/davide97g", url: cv.contacts.github },
    { id: "youtube", icon: Youtube, label: "@davideghi", url: cv.contacts.youtube },
    { id: "site", icon: Globe, label: "davideghiotto.it", url: cv.contacts.site },
  ];

  return (
    <div className="relative min-h-screen">
      <div className="print:hidden">
        <Nav />

        <main className="section-container pb-24 pt-10 md:pt-16">
          <Link to="/" className="hud inline-flex items-center gap-2 hover:text-primary">
            <ArrowLeft size={14} /> {t(cvUi.back)}
          </Link>

          {/* ------------------------------------------------------------ head */}
          <header className="mt-10 grid gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="hud text-primary">{t(cvUi.docTitle)}</span>
                <span className="hud" aria-hidden>
                  ·
                </span>
                <span className="hud">
                  {t(cvUi.updated)} {formatMonth(cv.updated, lang)}
                </span>
                <span className="hud" aria-hidden>
                  ·
                </span>
                <span className="hud inline-flex items-center gap-1.5">
                  <MapPin size={12} /> {t(cv.location)}
                </span>
              </div>
              <h1 className="display-xl mt-6">{cv.name}</h1>
              <p className="mt-5 font-display text-2xl font-semibold tracking-tight md:text-3xl">
                {t(cv.role)}
              </p>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {t(cv.tagline)}
              </p>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {contacts.map(({ id, icon: Icon, label, url }) => (
                  <li key={id}>
                    <a
                      href={url}
                      target={id === "email" ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      onClick={() => trackOutbound(`cv_${id}`, url)}
                      className="link-wipe inline-flex items-center gap-2 tabular-nums text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <Icon size={14} className="text-primary" /> {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4 lg:items-end">
              <HoloButton asChild variant="primary" size="lg">
                <a
                  href={pdfPath(lang)}
                  download
                  onClick={() => trackEvent("cv_download", { lang })}
                >
                  <Download size={16} /> {t(cvUi.download)}
                  <span className="tabular-nums text-xs opacity-70">{lang.toUpperCase()}</span>
                </a>
              </HoloButton>
              <a
                href={pdfPath(other)}
                download
                onClick={() => trackEvent("cv_download", { lang: other })}
                className="hud link-wipe inline-flex items-center gap-2 hover:text-foreground"
              >
                <Download size={12} /> {t(cvUi.downloadOther)} · PDF
              </a>

              <div className="mt-4 flex items-center gap-3">
                <span className="hud">{t(cvUi.view.label)}</span>
                <div
                  className="lang-switch flex items-center border border-border"
                  role="group"
                  aria-label={t(cvUi.view.label)}
                >
                  {(["human", "agent"] as const).map((id) => {
                    const Icon = id === "human" ? User : Bot;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={reader === id}
                        onClick={() => switchReader(id)}
                        className={`hud inline-flex items-center gap-1.5 px-2.5 py-1.5 transition-colors ${
                          reader === id
                            ? "bg-primary text-primary-foreground"
                            : "hover:text-foreground"
                        }`}
                      >
                        <Icon size={12} /> {t(cvUi.view[id])}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </header>

          {reader === "agent" ? (
            <section className="mt-12">
              <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {t(cvUi.view.hint)}
              </p>
              <CvAgentView />
            </section>
          ) : (
            <>
              {/* ------------------------------------------------------ stats */}
              <dl
                className="grid grid-cols-2 border-b border-border md:grid-cols-4"
              >
                {stats.map((stat, i) => (
                  <div
                    key={stat.label.en}
                    className={`cv-stat flex flex-col gap-3 py-8 ${
                      i % 2 ? "pl-6" : "pr-6"
                    } md:px-6 md:first:pl-0 ${i ? "md:border-l md:border-border" : ""} ${
                      i % 2 ? "border-l border-border" : ""
                    }`}
                  >
                    <dt className="hud whitespace-normal leading-snug">{t(stat.label)}</dt>
                    <dd className="display-md order-first text-primary">{stat.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-16 grid gap-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_24rem]">
                {/* -------------------------------------------- main column */}
                <div className="flex min-w-0 flex-col gap-16">
                  <section>
                    <Marker label={t(s.profile)} />
                    <div className="mt-8 flex max-w-3xl flex-col gap-5">
                      {profileParagraphs(lang).map((p, i) => (
                        <p
                          key={p}
                          className={
                            i === 0
                              ? "text-xl leading-relaxed text-foreground md:text-2xl"
                              : "leading-relaxed text-muted-foreground md:text-lg"
                          }
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </section>

                  <section>
                    <Marker label={t(s.experience)} />
                    <ol className="relative mt-10 ml-1 border-l border-border">
                      {cv.experience.map((job) => (
                        <li
                          key={job.company}
                          className="relative pb-10 pl-8 last:pb-0 md:pl-10"
                        >
                          <span
                            className="absolute -left-[5px] top-1.5 size-2.5 rounded-full border border-primary bg-background"
                            aria-hidden
                          >
                            {!job.end && (
                              <>
                                <span className="absolute inset-0 rounded-full bg-primary" />
                                <span className="absolute -inset-1 rounded-full bg-primary/40 motion-safe:animate-ping" />
                              </>
                            )}
                          </span>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="hud">{formatPeriod(job.start, job.end, lang)}</span>
                            {!job.end && (
                              <HoloBadge variant="success" className="text-xs">
                                {t(cvUi.now)}
                              </HoloBadge>
                            )}
                          </div>
                          <h3 className="mt-3 font-display text-xl font-semibold tracking-tight md:text-2xl">
                            {t(job.role)}
                          </h3>
                          <p className="mt-1 text-muted-foreground">{job.company}</p>
                          <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
                            {t(job.highlights).join(" ")}
                          </p>
                          {job.links && (
                            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                              {job.links.map((l) => (
                                <a
                                  key={l.url}
                                  href={l.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => trackOutbound(`cv_${l.label}`, l.url)}
                                  className="hud link-wipe inline-flex items-center gap-1 text-primary"
                                >
                                  {l.label} <ArrowUpRight size={12} />
                                </a>
                              ))}
                            </div>
                          )}
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {job.tags.map((tag) => (
                              <HoloBadge key={tag} variant="outline" shape="tag" className="text-muted-foreground">
                                {tag}
                              </HoloBadge>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section>
                    <Marker label={t(s.projects)} />
                    <div className="mt-10 grid gap-5 md:grid-cols-2">
                      {cv.projects.map((p) => (
                        <StickerCard key={p.name} glass ticks className="h-full gap-0">
                          <div className="flex items-center justify-between gap-3">
                            <span className="hud text-primary">{t(p.kind)}</span>
                            <span className="hud">{formatPeriod(p.start, p.end, lang)}</span>
                          </div>
                          <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                            {p.name}
                          </h3>
                          <p className="mt-1 text-sm text-primary">{t(p.tagline)}</p>
                          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                            {t(p.summary)}
                          </p>
                          <ul className="mt-4 flex flex-col gap-2">
                            {t(p.highlights).map((h) => (
                              <li key={h} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                                <span className="mt-2 h-px w-3 shrink-0 bg-primary" aria-hidden />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-5 flex flex-wrap gap-2">
                            {p.tags.map((tag) => (
                              <HoloBadge key={tag} variant="outline" shape="tag" className="text-muted-foreground">
                                {tag}
                              </HoloBadge>
                            ))}
                          </div>
                          <div className="min-h-6 grow" aria-hidden />
                          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-5">
                            {p.links.map((l) => (
                              <a
                                key={l.url}
                                href={l.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => trackOutbound(`cv_${p.name}_${l.label}`, l.url)}
                                className="hud link-wipe inline-flex items-center gap-1 hover:text-primary"
                              >
                                {l.label} <ArrowUpRight size={12} />
                              </a>
                            ))}
                          </div>
                        </StickerCard>
                      ))}
                    </div>
                  </section>
                </div>

                {/* -------------------------------------------------- aside */}
                <aside className="flex flex-col gap-14 lg:sticky lg:top-24 lg:self-start">
                  <section>
                    <Marker label={t(s.ai)} />
                    <div className="mt-7">
                      <span className="hud">{t(cvUi.aiTools)}</span>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cv.ai.tools.map((tool) => (
                          <HoloBadge key={tool} variant="success" shape="tag">
                            {tool}
                          </HoloBadge>
                        ))}
                      </div>
                      <ul className="mt-5 flex flex-col gap-2.5">
                        {t(cv.ai.practices).map((p) => (
                          <li key={p} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                            <span className="mt-2 h-px w-3 shrink-0 bg-primary" aria-hidden />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>

                  <section>
                    <Marker label={t(s.skills)} />
                    <dl className="mt-7 flex flex-col gap-5">
                      {cv.skills.map((g) => (
                        <div key={g.name.en} className="cv-skill">
                          <dt className="hud">{t(g.name)}</dt>
                          <dd className="mt-2.5 flex flex-wrap gap-1.5">
                            {g.items.map((item) => (
                              <HoloBadge key={item} variant="outline" shape="tag" className="text-muted-foreground">
                                {item}
                              </HoloBadge>
                            ))}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <section>
                    <Marker label={t(s.education)} />
                    <ul className="mt-7 flex flex-col gap-5">
                      {cv.education.map((e) => (
                        <li key={e.degree.en}>
                          <span className="hud">
                            {e.start} – {e.end}
                          </span>
                          <p className="mt-2 font-medium leading-snug">{t(e.degree)}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {t(e.school)} · <span className="text-primary">{t(e.score)}</span>
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <Marker label={t(s.languages)} />
                    <ul className="mt-7 flex flex-col gap-4">
                      {cv.languages.map((l) => (
                        <li key={l.name.en}>
                          <p className="font-medium">{t(l.name)}</p>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {t(l.level)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                </aside>
              </div>
            </>
          )}

          {/* --------------------------------------------------------- ask AI */}
          <div className="mt-24">
            <CvAskAi />
          </div>
        </main>

        <Footer />
      </div>

      <CvPaper lang={lang} />
    </div>
  );
}
