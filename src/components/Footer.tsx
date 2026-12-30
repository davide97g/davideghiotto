import LiquidCanvas from "@/components/LiquidCanvas";
import { useConsent } from "@/context/ConsentContext";
import { useLanguage } from "@/context/LanguageContext";
import { bio, socials, ui } from "@/data/content";
import { trackOutbound } from "@/lib/analytics";
import type { ArtSquare } from "@/lib/liquid/liquid";
import { footerScene } from "@/lib/liquid/scenes";
import { Link } from "react-router-dom";

const footerArt = ({ width, height }: DOMRect): ArtSquare =>
  width > 860 ? [width * 0.73, height * 0.42, height * 0.52] : [width * 0.76, height * 0.2, width * 0.36];

const link = "py-2 underline-offset-[6px] hover:underline";

/** Closes every page: how to reach me, where else I am, and the legal links. */
export default function Footer() {
  const { t } = useLanguage();
  const { openPreferences } = useConsent();

  return (
    <footer id="contact" className="relative overflow-hidden bg-ground">
      <LiquidCanvas scene={footerScene} artSquare={footerArt} />
      <div className="section-container relative pb-8 pt-[clamp(3.5rem,7vw,6rem)]">
        <h2 className="display-xl">{t(ui.contact.title)}</h2>
        <a href={`mailto:${bio.email}`} className="mt-8 inline-block py-1 text-xl underline-offset-[6px] hover:underline">
          {bio.email}
        </a>
        <ul className="mt-6 flex flex-wrap gap-x-6.5 font-medium">
          {socials.map((s) => (
            <li key={s.id} className="flex">
              <a href={s.url} target="_blank" rel="noopener noreferrer" onClick={() => trackOutbound(s.id, s.url)} className={link}>
                {s.name}
              </a>
            </li>
          ))}
          <li className="flex">
            <Link to="/cv" className={link}>
              CV
            </Link>
          </li>
          <li className="flex">
            <Link to="/ral" className={link}>
              {t(ui.ral.cta)}
            </Link>
          </li>
        </ul>
        <div className="mt-[clamp(3rem,6vw,5rem)] flex flex-wrap items-center gap-x-6 text-sm text-foreground/75">
          <p className="mr-auto py-2">
            © {new Date().getFullYear()} {bio.name}
          </p>
          <Link to="/privacy" className={link}>
            {t(ui.footer.privacy)}
          </Link>
          <Link to="/cookies" className={link}>
            {t(ui.footer.cookies)}
          </Link>
          <button type="button" onClick={openPreferences} className={`${link} cursor-pointer`}>
            {t(ui.footer.manageCookies)}
          </button>
        </div>
      </div>
    </footer>
  );
}
