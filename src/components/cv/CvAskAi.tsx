import { useLanguage } from "@/context/LanguageContext";
import { cvPrompt, cvUi, ME_URL } from "@/data/cv";
import { trackEvent } from "@/lib/analytics";
import { ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import { useState } from "react";
import { GlowField, GlowTextarea } from "@/components/ui/glow-input";
import { HoloButton } from "@/components/ui/holo-button";
import { StickerCard } from "@/components/ui/sticker-card";

const ASSISTANTS = {
  claude: (q: string) => `https://claude.ai/new?q=${encodeURIComponent(q)}`,
  chatgpt: (q: string) => `https://chatgpt.com/?q=${encodeURIComponent(q)}`,
} as const;

/**
 * "Ask an AI": a recruiter pastes a role, and the whole CV plus that role opens
 * as a prompt in their own assistant. Nothing leaves the page but the link they
 * click — no backend, no key, no data kept here. The holo edge of the page.
 */
export default function CvAskAi() {
  const { lang, t } = useLanguage();
  const [job, setJob] = useState("");
  const [copied, setCopied] = useState(false);

  const open = (id: keyof typeof ASSISTANTS) => {
    trackEvent("cv_ask_ai", { target: id, with_job: job.trim() ? 1 : 0 });
    window.open(ASSISTANTS[id](cvPrompt(lang, job)), "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cvPrompt(lang, job));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      trackEvent("cv_ask_ai", { target: "copy", with_job: job.trim() ? 1 : 0 });
    } catch {
      /* Clipboard refused: the two assistant buttons still work. */
    }
  };

  return (
    <StickerCard holo glass className="gap-0 p-6 md:p-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        <div>
          <span className="hud flex items-center gap-2 text-primary">
            <Sparkles size={13} /> {t(cvUi.ask.label)}
          </span>
          <h2 className="display-md mt-5 max-w-md">{t(cvUi.ask.title)}</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
            {t(cvUi.ask.lead)}
          </p>
          <div className="mt-7 flex flex-col gap-2">
            <span className="hud">{t(cvUi.ask.brief)}</span>
            <a
              href="/me.txt"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("cv_brief_open")}
              className="link-wipe inline-flex items-center gap-2 self-start font-mono text-sm text-primary"
            >
              {ME_URL.replace(/^https:\/\//, "")} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <GlowField label={t(cvUi.ask.field)} helper={t(cvUi.ask.helper)}>
            <GlowTextarea
              value={job}
              onChange={(e) => setJob(e.target.value)}
              placeholder={t(cvUi.ask.placeholder)}
              rows={5}
              data-lenis-prevent
            />
          </GlowField>
          <div className="flex flex-wrap gap-3">
            <HoloButton variant="primary" onClick={() => open("claude")}>
              {t(cvUi.ask.claude)} <ArrowUpRight size={14} />
            </HoloButton>
            <HoloButton variant="outline" onClick={() => open("chatgpt")}>
              {t(cvUi.ask.chatgpt)} <ArrowUpRight size={14} />
            </HoloButton>
            <HoloButton variant="ghost" onClick={copy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? t(cvUi.view.copied) : t(cvUi.ask.copy)}
            </HoloButton>
          </div>
        </div>
      </div>
    </StickerCard>
  );
}
