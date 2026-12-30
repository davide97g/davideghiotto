import { useLanguage } from "@/context/LanguageContext";
import { covers, ui } from "@/data/content";

/** The two posters, whole, next to the three rules they stand for. */
export default function ManifestoSection() {
  const { t } = useLanguage();

  return (
    <section className="home-section grid grid-cols-2 gap-4 md:grid-cols-[1.15fr_1fr_1fr]">
      <div className="flex flex-col justify-between gap-7 max-md:col-span-2 md:pr-5">
        <h2 className="display-lg">{t(ui.manifesto.title)}</h2>
        <ul>
          {t(ui.manifesto.rules).map((rule) => (
            <li key={rule} className="border-t py-3.5 text-xl tracking-tight">
              {rule}
            </li>
          ))}
        </ul>
      </div>
      {covers.map((cover) => (
        <picture key={cover.id}>
          <source srcSet={cover.avif} type="image/avif" sizes="(max-width: 768px) 46vw, 30vw" />
          <img src={cover.fallback} alt={t(cover.alt)} width={900} height={1136} loading="lazy" className="aspect-[4/5] w-full rounded-[1.125rem] object-cover" />
        </picture>
      ))}
    </section>
  );
}
