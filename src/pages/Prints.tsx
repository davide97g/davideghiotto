import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import PrintsSection from "@/components/prints/PrintsSection";
import { useLanguage } from "@/context/LanguageContext";
import { bio, ui } from "@/data/content";
import { useEffect } from "react";

/** `/3d`: the 3D prints, on their own page so the home never loads the viewer. */
export default function Prints() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = `${t(ui.prints.label)} — ${bio.name}`;
    return () => {
      document.title = `${bio.name} — Full-Stack Engineer, Frontend Lead, AI-Native`;
    };
  }, [t]);

  return (
    <>
      <Nav />
      <main className="section-container pb-24 pt-14 md:pt-20">
        <PrintsSection />
      </main>
      <Footer />
    </>
  );
}
