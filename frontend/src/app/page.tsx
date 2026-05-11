import Hero from "./_components/Hero";
import About from "./_components/About";
import { UpcomingEvents } from "./_components/UpcomingEvents";

export default function Page() {
  return (
    <main>
      <Hero />
      <UpcomingEvents />
      <About />
    </main>
  );
}
