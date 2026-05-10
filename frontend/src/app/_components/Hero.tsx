import React from 'react';

const Hero = () => {
  return (
    <section 
      className="relative h-screen flex items-center justify-center text-white text-center bg-cover bg-center"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')" }}
    >
      <div className="absolute inset-0 bg-black opacity-50"></div>
      <div className="relative z-10 px-4">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">
          The Future of Events is Here
        </h1>
        <p className="max-w-2xl mx-auto mb-8 text-lg">
          Join us for an unforgettable experience. The best speakers, the best venue, and the best community.
        </p>
        <button className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300">
          Get Your Ticket
        </button>
      </div>
    </section>
  );
};

export default Hero;
