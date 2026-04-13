import {
  Navbar,
  HeroSection,
  EventOverview,
  AboutSection,
  VenueSection,
  RegistrationSection,
  Footer,
} from "@/components/landing";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main>
        <HeroSection />
        <EventOverview />
        <AboutSection />
        <VenueSection />
        <RegistrationSection />
      </main>
      <Footer />
    </div>
  );
}
