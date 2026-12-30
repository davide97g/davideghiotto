import SectionHead from "@/components/home/SectionHead";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/content";
import { channel, thumbnailUrl, watchUrl } from "@/data/youtube";
import { useDayMonth } from "@/hooks/use-day-month";
import { trackOutbound } from "@/lib/analytics";
import { useChannelData } from "@/lib/youtubeLive";

/** The four latest uploads. A row on desktop, a native swipe list on a phone. */
export default function VideoSection() {
  const { t } = useLanguage();
  const day = useDayMonth();
  const { videos } = useChannelData();

  return (
    <section id="channel" className="home-section">
      <SectionHead title={t(ui.nav.channel)}>
        <a
          href={channel.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackOutbound("youtube", channel.url)}
          className="py-2 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {t(ui.channel.all)}
        </a>
      </SectionHead>
      <ul className="grid snap-x snap-mandatory gap-4 max-md:-mr-(--gutter) max-md:auto-cols-[72%] max-md:grid-flow-col max-md:overflow-x-auto max-md:pr-(--gutter) md:grid-cols-4">
        {videos.slice(0, 4).map((video) => (
          <li key={video.id} className="snap-start">
            <a href={watchUrl(video.id)} target="_blank" rel="noopener noreferrer" className="group block">
              {/* hqdefault is 4:3 with black bars; the scale crops them. */}
              <span className="block aspect-video overflow-hidden rounded-xl bg-card">
                <img src={thumbnailUrl(video.id)} alt="" loading="lazy" className="size-full scale-[1.35] object-cover" />
              </span>
              <h3 className="mt-3 line-clamp-3 font-medium leading-snug underline-offset-4 group-hover:underline">{video.title}</h3>
              <time dateTime={video.publishedAt} className="text-sm text-muted-foreground">
                {day(video.publishedAt)}
              </time>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
