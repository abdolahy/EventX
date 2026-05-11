import Hero from "./_components/Hero";
import About from "./_components/About";
import HowItWorks from "./_components/HowItWorks";
import { Navbar } from "@/components/landing";
import { Footer } from "@/components/landing";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <About />
      </main>
      <Footer />
    </>
  );
}
