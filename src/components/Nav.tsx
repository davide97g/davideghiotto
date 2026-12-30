import { useLanguage } from "@/context/LanguageContext";
import { bio, ui } from "@/data/content";
import { trackEvent } from "@/lib/analytics";
import { Link } from "react-router-dom";

const LINKS = [
  { id: "work", label: ui.nav.work },
  { id: "channel", label: ui.nav.channel },
  { id: "journal", label: ui.nav.journal },
  { id: "contact", label: ui.nav.contact },
] as const;

const linkClass = "py-2.5 underline-offset-[6px] hover:underline";

/** The one nav: in the flow, every link visible at every width, no drawer. */
export default function Nav() {
  const { lang, setLang, t } = useLanguage();
  const other = lang === "en" ? "it" : "en";

  return (
    <nav
      aria-label={t(ui.nav.label)}
      className="relative z-10 flex flex-wrap items-center gap-x-6 bg-background px-(--edge) pb-1.5 pt-3 font-medium md:gap-x-7 md:bg-transparent md:pt-(--gutter)"
    >
      <Link to="/" className="mr-auto py-2.5 text-lg font-semibold tracking-tight md:mr-5">
        {bio.name}
      </Link>
      {/* On a phone the links take a second row, under the name and the CV. */}
      <div className="order-3 flex w-full gap-x-6 md:order-none md:w-auto md:gap-x-7">
        {LINKS.map(({ id, label }) => (
          <Link
            key={id}
            to={id === "contact" ? { hash: "contact" } : `/#${id}`}
            onClick={() => trackEvent("nav_click", { target: id })}
            className={linkClass}
          >
            {t(label)}
          </Link>
        ))}
      </div>
      <Link
        to="/cv"
        onClick={() => trackEvent("nav_click", { target: "cv" })}
        className="rounded-lg bg-primary px-4.5 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90"
      >
        CV
      </Link>
      <button
        type="button"
        lang={other}
        onClick={() => {
          setLang(other);
          trackEvent("language_change", { lang: other });
        }}
        className={`${linkClass} cursor-pointer`}
      >
        {other === "it" ? "Italiano" : "English"}
      </button>
    </nav>
  );
}
