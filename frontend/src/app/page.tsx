import Hero from "./_components/Hero";
import About from "./_components/About";
import { UpcomingEvents } from "./_components/UpcomingEvents";
import HowItWorks from "./_components/HowItWorks";
import { Navbar } from "@/components/landing";
import { Footer } from "@/components/landing";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <UpcomingEvents />
        <About />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
