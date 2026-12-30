import { useLanguage } from "@/context/LanguageContext";
import { featuredProjects, ui } from "@/data/content";
import { journalPosts } from "@/data/journal";
import { watchUrl } from "@/data/youtube";
import { useDayMonth } from "@/hooks/use-day-month";
import { useChannelData } from "@/lib/youtubeLive";
import { Link } from "react-router-dom";

const cell =
  "group block py-4 md:py-5.5 md:pr-6 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-6 max-md:[&:not(:first-child)]:border-t";
const value = "mt-0.5 line-clamp-2 block font-medium underline-offset-4 group-hover:underline";

/** What is happening right now: the project on the bench, the latest video, the latest note. */
export default function NowStrip() {
  const { t } = useLanguage();
  const day = useDayMonth();
  const { videos } = useChannelData();
  const bench = featuredProjects.find((p) => p.id === "keybordy-mp") ?? featuredProjects[0];
  const video = videos[0];
  const note = journalPosts[0];

  return (
    <div className="grid border-b md:grid-cols-3">
      <a href={bench.site} target="_blank" rel="noopener noreferrer" className={cell}>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="size-2 rounded-full bg-live" aria-hidden /> {t(ui.now.bench)}
        </span>
        <span className={value}>
          {bench.name}: {t(bench.tagline)}
        </span>
      </a>
      <a href={watchUrl(video.id)} target="_blank" rel="noopener noreferrer" className={cell}>
        <span className="block text-sm text-muted-foreground">
          {t(ui.now.video)}, {day(video.publishedAt)}
        </span>
        <span className={value}>{video.title}</span>
      </a>
      <Link to={`/journal/${note.slug}`} className={cell}>
        <span className="block text-sm text-muted-foreground">
          {t(ui.now.note)}, {day(note.date)}
        </span>
        <span className={value}>{t(note.title)}</span>
      </Link>
    </div>
  );
}
