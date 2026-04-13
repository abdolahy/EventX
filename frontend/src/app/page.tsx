import {
  Navbar,
  HeroSection,
  AboutSection,
  FeaturedEventsSection,
  RegistrationSection,
  Footer,
} from "@/components/landing";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0A0F1C]">
      <Navbar />
      <main className="bg-[#0A0F1C]">
        <HeroSection />
        <AboutSection />
        <FeaturedEventsSection />
        <RegistrationSection />
      </main>
      <Footer />
    </div>
  );
}
