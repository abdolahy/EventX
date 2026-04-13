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
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <FeaturedEventsSection />
        <RegistrationSection />
      </main>
      <Footer />
    </div>
  );
}
