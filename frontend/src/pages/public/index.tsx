import Header from "@/components/layout/header";
import GlanceSection from "@/components/public/glance";
import HeroSection from "@/components/public/hero";

export default function Index() {
  return (
    <div className="flex flex-col w-dvw h-dvh">
      <Header />
      <main className="w-full h-full items-center justify-center overflow-y-auto">
        <HeroSection />
        <GlanceSection />
      </main>
    </div>
  );
}
