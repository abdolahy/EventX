import React from 'react';

const Hero = () => {
  return (
    <section className="relative text-white text-center py-20 bg-grid-purple-500/[0.2]">
      <div className="absolute pointer-events-none inset-0 flex items-center justify-center bg-black [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"></div>
      <div className="relative z-10">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-400">
          Re-imagining Event
        </h1>
        <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6">
          Experiences
        </h2>
        <p className="max-w-2xl mx-auto mb-8 text-lg text-neutral-300">
          Join us for a revolutionary event experience. Connect, learn, and be inspired by the brightest minds in the industry.
        </p>
        <div className="flex justify-center gap-4">
          <button className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-3 px-8 rounded-full transition-all duration-300">
            Get Your Ticket
          </button>
          <button className="bg-transparent border-2 border-white text-white font-semibold py-3 px-8 rounded-full hover:bg-white hover:text-black transition-all duration-300">
            Become a Sponsor
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
