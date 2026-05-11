'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useProgressRouter } from '@/hooks/useProgressRouter';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const LoginModal = dynamic(() => import('@/components/auth/LoginModal').then(m => m.LoginModal), { ssr: false });
const SignupModal = dynamic(() => import('@/components/auth/SignupModal').then(m => m.SignupModal), { ssr: false });

const Hero = () => {
  const { user } = useAuth();
  const router = useProgressRouter();
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);

  const handleGetTicketClick = () => {
    if (user) {
      router.push('/events');
    } else {
      setLoginModalOpen(true);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };

  return (
    <>
      <section 
        className="relative h-screen flex items-center justify-center text-white text-center bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')" }}
      >
        <div className="absolute inset-0 bg-black opacity-60"></div>
        <motion.div 
          className="relative z-10 px-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">
            Attend Events Without Edges
          </motion.h1>
          <motion.p variants={itemVariants} className="max-w-2xl mx-auto mb-8 text-lg">
            Join us for an unforgettable experience. The best speakers, the best venue, and the best community.
          </motion.p>
          <motion.div variants={itemVariants} className="flex flex-wrap justify-center items-center gap-4">
            <button onClick={handleGetTicketClick} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300">
              Get Your Ticket
            </button>
            {user && (
              <button onClick={() => router.push('/dashboard/bookings')} className="border border-purple-600 hover:bg-purple-700/20 text-white font-bold py-3 px-8 rounded-full transition-all duration-300">
                My Bookings
              </button>
            )}
          </motion.div>
        </motion.div>
      </section>

      {loginModalOpen && (
        <LoginModal
          onClose={() => setLoginModalOpen(false)}
          onSwitchToSignup={() => {
            setLoginModalOpen(false);
            setSignupModalOpen(true);
          }}
        />
      )}

      {signupModalOpen && (
        <SignupModal
          onClose={() => setSignupModalOpen(false)}
          onSwitchToLogin={() => {
            setSignupModalOpen(false);
            setLoginModalOpen(true);
          }}
        />
      )}
    </>
  );
};

export default Hero;
