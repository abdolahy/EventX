import WanderfulHero from "./_components/WanderfulHero";
import About from "./_components/About";
import { UpcomingEvents } from "./_components/UpcomingEvents";

export default function Page() {
  return (
    <main>
      <WanderfulHero />
      <UpcomingEvents />
      <About />
    </main>
  );
}
