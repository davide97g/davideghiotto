import Nav from "@/components/Nav";
import { HoloButton } from "@/components/ui/holo-button";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/content";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

export default function NotFound() {
  const { t } = useLanguage();
  const { pathname } = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", pathname);
  }, [pathname]);

  return (
    <>
      <Nav />
      <main className="section-container py-20 md:py-28">
        <h1 className="display-xl">404</h1>
        <p className="mb-9 mt-5 text-xl text-muted-foreground">{t(ui.notFound.lead)}</p>
        <HoloButton asChild variant="primary" size="lg">
          <Link to="/">{t(ui.notFound.home)}</Link>
        </HoloButton>
      </main>
    </>
  );
}
