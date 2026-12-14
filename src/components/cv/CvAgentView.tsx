import { useLanguage } from "@/context/LanguageContext";
import { cvJsonResume, cvMarkdown, cvUi, markdownPath } from "@/data/cv";
import { trackEvent } from "@/lib/analytics";
import { Check, Copy, FileDown } from "lucide-react";
import { useMemo, useState } from "react";
import { HoloButton } from "@/components/ui/holo-button";
import { StickerCard } from "@/components/ui/sticker-card";

type Format = "md" | "json";

/**
 * The "Agent" reader: the CV as the plain text an LLM or an ATS reads best,
 * byte for byte what `/cv.md` and `/cv.json` serve. Copy and save act on the
 * tab that is showing.
 */
export default function CvAgentView() {
  const { lang, t } = useLanguage();
  const [format, setFormat] = useState<Format>("md");
  const [copied, setCopied] = useState(false);

  const body = useMemo(
    () => (format === "md" ? cvMarkdown(lang) : `${JSON.stringify(cvJsonResume(), null, 2)}\n`),
    [format, lang]
  );
  const file = format === "md" ? markdownPath(lang).slice(1) : "cv.json";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      trackEvent("cv_copy", { format, lang });
    } catch {
      /* Clipboard refused (insecure context, permissions): the text is still selectable. */
    }
  };

  const save = () => {
    const blob = new Blob([body], {
      type: format === "md" ? "text/markdown;charset=utf-8" : "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `davide-ghiotto-${file}`;
    a.click();
    URL.revokeObjectURL(url);
    trackEvent("cv_save_text", { format, lang });
  };

  return (
    <StickerCard glass className="cv-terminal gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-destructive/70" />
            <span className="size-2.5 rounded-full bg-primary/50" />
            <span className="size-2.5 rounded-full bg-primary" />
          </span>
          <div className="lang-switch flex items-center border border-border" role="group" aria-label="Format">
            {(["md", "json"] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={format === id}
                onClick={() => setFormat(id)}
                className={`hud px-2.5 py-1.5 normal-case transition-colors ${
                  format === id
                    ? "bg-primary text-primary-foreground"
                    : "hover:text-foreground"
                }`}
              >
                {id === "md" ? markdownPath(lang).slice(1) : "cv.json"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <HoloButton variant="ghost" size="sm" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? t(cvUi.view.copied) : t(cvUi.view.copy)}
          </HoloButton>
          <HoloButton variant="outline" size="sm" onClick={save}>
            <FileDown size={14} /> {t(cvUi.view.save)}
          </HoloButton>
        </div>
      </div>
      {/* data-lenis-prevent hands the wheel to this box: Lenis owns page scroll
          and would otherwise swallow it. */}
      <pre
        data-lenis-prevent
        tabIndex={0}
        className="max-h-[72vh] overflow-auto whitespace-pre-wrap break-words p-5 font-mono text-xs leading-relaxed text-muted-foreground md:p-7 md:text-[0.8125rem]"
      >
        <code>{body}</code>
      </pre>
    </StickerCard>
  );
}
