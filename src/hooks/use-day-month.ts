import { useLanguage } from "@/context/LanguageContext";
import { useMemo } from "react";

/** Formats an ISO date as "12 October" / "12 ottobre". */
export function useDayMonth() {
  const { lang } = useLanguage();
  return useMemo(() => {
    const format = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long" });
    return (iso: string) => format.format(new Date(iso));
  }, [lang]);
}
