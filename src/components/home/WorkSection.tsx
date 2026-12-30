import SectionHead from "@/components/home/SectionHead";
import { useLanguage } from "@/context/LanguageContext";
import { featuredProjects, projects, ui, type ProjectArea } from "@/data/content";
import { watchUrl } from "@/data/youtube";
import { trackEvent, trackOutbound } from "@/lib/analytics";
import { useState } from "react";
import { Link } from "react-router-dom";

const FILTERS = ["all", "ai", "web", "hardware"] as const;
type Filter = (typeof FILTERS)[number];

const row =
  "group grid grid-cols-[5.25rem_1fr] items-center gap-x-4 gap-y-1 border-b py-3.5 md:grid-cols-[7rem_1fr_1.5fr_7.5rem] md:gap-x-5.5";
const thumb = "h-14 w-full rounded-lg object-cover max-md:row-span-2 md:h-16.5";
const cardLink = "py-1.5 underline-offset-4 hover:underline";
const rowTitle = "text-xl font-medium tracking-tight";

function RowBody({ initial, title, blurb, note }: { initial: string; title: string; blurb: string; note: string }) {
  return (
    <>
      {initial.startsWith("/") ? (
        <img src={initial} alt="" loading="lazy" className={thumb} />
      ) : (
        <span aria-hidden className={`${thumb} grid place-items-center bg-secondary text-xl font-semibold text-muted-foreground`}>
          {initial}
        </span>
      )}
      <h3 className={`${rowTitle} underline-offset-[5px] group-[a]:group-hover:underline`}>{title}</h3>
      <p className="text-muted-foreground max-md:text-[0.9375rem]">{blurb}</p>
      <span className="text-right text-sm text-muted-foreground max-md:hidden">{note}</span>
    </>
  );
}

/** Every project in one list: the current ones large, the first across the full width, the rest one line each. */
export default function WorkSection() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<Filter>("all");
  const shown = (areas: ProjectArea[]) => filter === "all" || areas.includes(filter);

  const featured = featuredProjects.filter((p) => shown(p.areas));
  // An odd count gives the first card the full row, so no card is left alone.
  const isWide = (i: number) => i === 0 && featured.length % 2 === 1;

  return (
    <section id="work" className="home-section">
      <SectionHead title={t(ui.nav.work)}>
        <div role="group" aria-label={t(ui.work.filter)} className="flex rounded-xl bg-card p-1 max-sm:w-full">
          {FILTERS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => {
                setFilter(id);
                trackEvent("work_filter", { filter: id });
              }}
              className="h-11 cursor-pointer rounded-[0.5625rem] px-4 text-[0.9375rem] font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground max-sm:flex-1 max-sm:px-1"
            >
              {t(ui.work.filters[id])}
            </button>
          ))}
        </div>
      </SectionHead>

      <div className="grid gap-4 md:grid-cols-2">
        {featured.map((p, i) => (
          <article key={p.id} className={`group relative overflow-hidden rounded-[1.125rem] bg-card ${isWide(i) ? "md:col-span-2" : ""}`}>
            <picture>
              <source srcSet={p.shots[0].avif} type="image/avif" />
              <img src={p.shots[0].fallback} alt={t(p.shots[0].alt)} loading="lazy" className={`w-full object-cover ${isWide(i) ? "aspect-[4/3] object-[10%] md:aspect-[21/9]" : "aspect-[16/10]"}`} />
            </picture>
            <div className="px-5.5 pb-6 pt-5">
              <h3 className="text-2xl font-semibold tracking-tight">
                {/* The title link covers the card; the two below sit above it. */}
                <a
                  href={p.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOutbound(`project_${p.id}`, p.site)}
                  className="underline-offset-[5px] after:absolute after:inset-0 group-hover:underline"
                >
                  {p.name}
                </a>
              </h3>
              <p className="mt-1 text-muted-foreground">{t(p.blurb)}</p>
              <p className="relative mt-3 flex w-fit gap-5 text-[0.9375rem] font-medium empty:hidden">
                {p.trailers[0] && (
                  <a href={watchUrl(p.trailers[0].id)} target="_blank" rel="noopener noreferrer" className={cardLink}>
                    {t(ui.work.trailer)}
                  </a>
                )}
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noopener noreferrer" className={cardLink}>
                    {t(ui.work.source)}
                  </a>
                )}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4">
        {projects.filter((p) => shown(p.areas)).map((p) => {
          const body = (
            <RowBody
              initial={p.shot?.fallback ?? p.title.charAt(0)}
              title={p.title}
              blurb={t(p.blurb)}
              note={p.link ? p.year.replace(" —", "") : t(ui.work.soon)}
            />
          );
          return p.link ? (
            <a key={p.title} href={p.link} target="_blank" rel="noopener noreferrer" onClick={() => trackOutbound(`project_${p.title}`, p.link!)} className={row}>
              {body}
            </a>
          ) : (
            <div key={p.title} className={row}>
              {body}
            </div>
          );
        })}
        {shown(["hardware"]) && (
          <Link to="/3d" className={row}>
            <RowBody initial="3D" title={t(ui.prints.label)} blurb={t(ui.prints.blurb)} note={t(ui.prints.live)} />
          </Link>
        )}
      </div>
    </section>
  );
}
