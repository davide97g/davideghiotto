import SectionHead from "@/components/home/SectionHead";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/content";
import { journalPosts } from "@/data/journal";
import { useDayMonth } from "@/hooks/use-day-month";
import { Link } from "react-router-dom";

export default function NotesSection() {
  const { t } = useLanguage();
  const day = useDayMonth();

  return (
    <section id="journal" className="home-section">
      <SectionHead title={t(ui.nav.journal)}>
        <p className="py-2 text-muted-foreground">{t(ui.journal.tagline)}</p>
      </SectionHead>
      <ul>
        {journalPosts.map((post) => (
          <li key={post.slug} className="border-b">
            <Link
              to={`/journal/${post.slug}`}
              className="group grid grid-cols-[5.25rem_1fr] items-baseline gap-x-4 gap-y-1 py-4 md:grid-cols-[7rem_1fr_1.5fr] md:gap-x-5.5"
            >
              <time dateTime={post.date} className="text-sm text-muted-foreground max-md:row-span-2">
                {day(post.date)}
              </time>
              <h3 className="text-xl font-medium leading-snug tracking-tight underline-offset-[5px] group-hover:underline">{t(post.title)}</h3>
              <p className="line-clamp-2 text-muted-foreground max-md:text-[0.9375rem]">{t(post.excerpt)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
