import Hero from "./_components/Hero";
import Sponsors from "./_components/Sponsors";
import About from "./_components/About";
import Contact from "./_components/Contact";
import { UpcomingEvents } from "./_components/UpcomingEvents";

export default function Page() {
  return (
    <main>
      <Hero />
      <UpcomingEvents />
            <About />
      <Sponsors />
      <Contact />
    </main>
  );
}
