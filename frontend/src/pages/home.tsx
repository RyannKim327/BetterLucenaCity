import Hero from "@/components/section/hero";
import About from "@/components/section/about";
import Services from "@/components/section/services";
import FaresSection from "@/components/section/fares";
import AnnouncementsSection from "@/components/section/announcements";
import LiveDataSection from "@/components/section/live-data";
import HistorySection from "@/components/section/history";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <FaresSection />
      <AnnouncementsSection />
      <LiveDataSection />
      <HistorySection />
    </>
  );
}
