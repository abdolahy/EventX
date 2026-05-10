import React from 'react';

const About = () => {
  return (
    <section id="about" className="py-20 bg-black text-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-4">About The Event</h2>
            <p className="text-gray-400 mb-6">
              EventX is a premier conference for innovators, creators, and technology enthusiasts. Our mission is to bring together the brightest minds to share ideas, foster collaboration, and explore the future of technology and design.
            </p>
            <p className="text-gray-400">
              Join us for two days of inspiring talks, hands-on workshops, and networking opportunities with industry leaders from around the globe. Whether you're a seasoned professional or just starting your journey, EventX offers a unique platform to learn, grow, and connect.
            </p>
          </div>
          <div>
            <img 
              src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
              alt="About EventX" 
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
