import LiquidCanvas from "@/components/LiquidCanvas";
import Nav from "@/components/Nav";
import { HoloButton } from "@/components/ui/holo-button";
import { useLanguage } from "@/context/LanguageContext";
import { bio, experiences, ui } from "@/data/content";
import type { ArtSquare } from "@/lib/liquid/liquid";
import { heroScene, PORTRAIT_RECT } from "@/lib/liquid/scenes";

/** The art square is a real element, so CSS decides where it sits at each width. */
const heroArt = (rect: DOMRect, canvas: HTMLCanvasElement): ArtSquare => {
  const art = canvas.parentElement!.querySelector(".hero-art")!.getBoundingClientRect();
  return [art.left - rect.left + art.width / 2, art.top - rect.top + art.height / 2, art.width / 2];
};

const [left, , width, height] = PORTRAIT_RECT;
const portraitBox = {
  left: `${(left + 1) * 50}%`,
  top: `${(2 - height) * 50}%`,
  width: `${width * 50}%`,
  height: `${height * 50}%`,
};

/** The opening poster: headline on the left, the portrait inside the live ribbons on the right. */
export default function Hero() {
  const { t } = useLanguage();
  const job = experiences[0];

  return (
    <header className="hero">
      <Nav />
      <div className="hero-art">
        <img
          src="/portrait-1400.webp"
          srcSet="/portrait-800.webp 800w, /portrait-1400.webp 1400w"
          sizes="(max-width: 860px) 81vw, 90svh"
          alt={t(ui.hero.portraitAlt)}
          width={1400}
          height={1204}
          // React 18 only passes the lowercase spelling through.
          {...{ fetchpriority: "high" }}
          style={portraitBox}
        />
      </div>
      <LiquidCanvas scene={heroScene} artSquare={heroArt} />

      <div className="hero-copy">
        <h1>
          {t(ui.hero.headline).map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}{" "}
            </span>
          ))}
        </h1>
        <p className="mb-6 mt-5 max-w-[33ch] text-lg leading-normal md:mt-6">{t(ui.hero.short)}</p>
        <div className="flex flex-wrap gap-2.5">
          <HoloButton asChild variant="primary" size="lg">
            <a href="#work">{t(ui.hero.ctaPrimary)}</a>
          </HoloButton>
          <HoloButton asChild variant="secondary" size="lg">
            <a href="#contact">{t(ui.hero.ctaSecondary)}</a>
          </HoloButton>
        </div>
      </div>

      <div className="hero-foot">
        <p>
          {t(job.role)}
          <b>{job.company}</b>
        </p>
        <i aria-hidden />
        <p>
          {t(bio.location)}
          <b>{new Date().getFullYear()}</b>
        </p>
      </div>
    </header>
  );
}
