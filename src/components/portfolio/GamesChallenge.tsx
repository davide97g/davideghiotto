import Reveal from "@/components/motion/Reveal";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/content";
import { trackOutbound } from "@/lib/analytics";
import { ArrowUpRight, Gamepad2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HoloBadge } from "@/components/ui/holo-badge";
import { HoloButton } from "@/components/ui/holo-button";
import { StickerCard } from "@/components/ui/sticker-card";

export const GAMES_URL = "https://videogiochi.davideghiotto.it/#calendario";
const DISMISS_KEY = "games-widget-hidden";

/** Day of the December 2026 challenge in Rome time: 0 before it starts, 32 after it ends. */
const challengeDay = () => {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Rome" }));
  const start = new Date(2026, 11, 1);
  if (now < start) return 0;
  const d = Math.floor((now.getTime() - start.getTime()) / 86_400_000) + 1;
  return d > 31 ? 32 : d;
};

/** Big banner right under the hero: the December games challenge. Gone once December ends. */
export default function GamesChallenge() {
  return challengeDay() > 31 ? null : <ChallengeBanner />;
}

function ChallengeBanner() {
  const { t } = useLanguage();
  const copy = ui.games;
  const ref = useRef<HTMLElement>(null);
  const [pastBanner, setPastBanner] = useState(false);

  // The floating widget shows up only once the banner has scrolled above the viewport.
  // A passive scroll check (once per frame at most): IntersectionObserver missed the exit
  // under the smooth-scroll setup.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      setPastBanner(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <section ref={ref} id="videogiochi" className="px-6 py-16 md:px-12 md:py-24" aria-labelledby="games-title">
        <Reveal>
          <StickerCard holo ticks className="mx-auto max-w-6xl">
            <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              <div className="flex flex-col gap-5">
                <HoloBadge>{t(copy.label)}</HoloBadge>
                <h2 id="games-title" className="font-display text-4xl font-semibold leading-[0.95] tracking-tight md:text-6xl">
                  {t(copy.title)}
                </h2>
                <p className="max-w-prose text-muted-foreground md:text-lg">{t(copy.lead)}</p>
                <p className="hud text-muted-foreground">{t(copy.first)}</p>
                <HoloButton asChild variant="primary" size="lg" className="self-start">
                  <a href={GAMES_URL} target="_blank" rel="noopener" onClick={() => trackOutbound("videogiochi", GAMES_URL)}>
                    <Gamepad2 aria-hidden />
                    {t(copy.cta)}
                    <ArrowUpRight aria-hidden />
                  </a>
                </HoloButton>
              </div>
              <a href={GAMES_URL} target="_blank" rel="noopener" tabIndex={-1} aria-hidden onClick={() => trackOutbound("videogiochi", GAMES_URL)}>
                <img
                  src="/videogiochi-cover.png"
                  alt={t(copy.imageAlt)}
                  width={630}
                  height={500}
                  loading="lazy"
                  className="games-cover w-full rounded-xl"
                />
              </a>
            </div>
          </StickerCard>
        </Reveal>
      </section>
      <GamesWidget show={pastBanner} />
    </>
  );
}

/** Small floating pill that keeps pointing at the challenge while scrolling the rest of the page. */
function GamesWidget({ show }: { show: boolean }) {
  const { t } = useLanguage();
  const copy = ui.games;
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  if (hidden) return null;
  const day = challengeDay();
  const label = day === 0 ? t(copy.widgetSoon) : t(copy.widgetDay).replace("{n}", String(day));
  return (
    <div className="games-widget" data-show={show ? "true" : "false"}>
      <a href={GAMES_URL} target="_blank" rel="noopener" onClick={() => trackOutbound("videogiochi", GAMES_URL)} className="games-widget__link">
        <Gamepad2 aria-hidden className="size-4" />
        <span>{label}</span>
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
      <button
        type="button"
        className="games-widget__close"
        aria-label={t(copy.dismiss)}
        onClick={() => {
          setHidden(true);
          try {
            sessionStorage.setItem(DISMISS_KEY, "1");
          } catch {
            /* nothing to persist */
          }
        }}
      >
        <X aria-hidden className="size-3.5" />
      </button>
    </div>
  );
}
