'use client';

import React from 'react';
import { motion, Variants, Easing } from 'framer-motion';

const About = () => {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.3, delayChildren: 0.2 },
    },
  };

  const textVariants: Variants = {
    hidden: { x: -50, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' as Easing } },
  };

  const imageVariants: Variants = {
    hidden: { x: 50, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' as Easing } },
  };

  return (
    <motion.section
      id="about"
      className="py-20 bg-black text-white"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={containerVariants}
    >
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div variants={textVariants}>
            <h2 className="text-4xl font-bold mb-4">About The Event</h2>
            <p className="text-gray-400 mb-6">
              EventX is a premier conference for innovators, creators, and technology enthusiasts. Our mission is to bring together the brightest minds to share ideas, foster collaboration, and explore the future of technology and design.
            </p>
            <p className="text-gray-400">
              Join us for two days of inspiring talks, hands-on workshops, and networking opportunities with industry leaders from around the globe. Whether you're a seasoned professional or just starting your journey, EventX offers a unique platform to learn, grow, and connect.
            </p>
          </motion.div>
          <motion.div variants={imageVariants}>
            <img 
              src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
              alt="About EventX" 
              className="rounded-lg shadow-2xl"
            />
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

export default About;
