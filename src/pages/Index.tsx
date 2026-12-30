import Footer from "@/components/Footer";
import Hero from "@/components/home/Hero";
import ManifestoSection from "@/components/home/ManifestoSection";
import NotesSection from "@/components/home/NotesSection";
import NowStrip from "@/components/home/NowStrip";
import VideoSection from "@/components/home/VideoSection";
import WorkSection from "@/components/home/WorkSection";

export default function Index() {
  return (
    <>
      <Hero />
      <main className="section-container pb-[clamp(4.5rem,9vw,8rem)]">
        <NowStrip />
        <WorkSection />
        <VideoSection />
        <ManifestoSection />
        <NotesSection />
      </main>
      <Footer />
    </>
  );
}
