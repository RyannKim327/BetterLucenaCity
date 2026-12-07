import LiveDataSection from "@/components/live/live-data-section";
import AnnouncementSection from "@/components/sections/announcement";
import AboutSection from "@/components/sections/about";
import FaresSection from "@/components/sections/fares";
import HeroSection from "@/components/sections/hero";
import History from "@/components/sections/history";

export const revalidate = 300;


export default function Home() {

  return (
    <>
      <HeroSection />
      <AboutSection />
      <FaresSection />
      <AnnouncementSection />
      <LiveDataSection />
      <History />
    </>
  );
}
