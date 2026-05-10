import Hero from "./_components/Hero";
import Speakers from "./_components/Speakers";
import Schedule from "./_components/Schedule";
import Sponsors from "./_components/Sponsors";
import About from "./_components/About";
import Contact from "./_components/Contact";

export default function Page() {
  return (
    <main>
      <Hero />
      <Speakers />
      <Schedule />
      <About />
      <Sponsors />
      <Contact />
    </main>
  );
}
