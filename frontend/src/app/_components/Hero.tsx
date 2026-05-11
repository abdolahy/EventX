'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useProgressRouter } from '@/hooks/useProgressRouter';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const LoginModal  = dynamic(() => import('@/components/auth/LoginModal').then(m => m.LoginModal),  { ssr: false });
const SignupModal = dynamic(() => import('@/components/auth/SignupModal').then(m => m.SignupModal), { ssr: false });

const HERO_IMAGE = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format&fit=crop';

const stats = [
  { value: '10k+', label: 'Events Booked' },
  { value: '500+', label: 'Verified Organizers' },
  { value: '4.9★', label: 'Average Rating' },
  { value: '50+', label: 'Cities' },
];

export default function Hero() {
  const { user } = useAuth();
  const router = useProgressRouter();
  const [showLogin,  setShowLogin]  = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  const handleCTA = () => {
    if (user) router.push('/events');
    else setShowSignup(true);
  };

  return (
    <>
      <section
        className="relative min-h-screen flex flex-col justify-center overflow-hidden"
        style={{ background: 'var(--color-bg)' }}
      >
        {/* Background image with dark overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(8,9,15,0.75) 0%, rgba(8,9,15,0.60) 50%, rgba(8,9,15,0.92) 100%)' }} />

        {/* Blue radial glow — kept small to avoid GPU pressure */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(26,140,255,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }} />

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            {/* Section label */}
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-6" style={{ color: '#1a8cff' }}>
              PREMIER EVENT DISCOVERY
            </p>

            {/* Heading */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.05] tracking-tight text-white mb-6">
              Discover Events<br />
              <span style={{ color: '#1a8cff' }}>Worth Attending.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg leading-relaxed max-w-xl mb-10" style={{ color: '#8a8fa8' }}>
              Curated conferences, workshops, concerts and experiences — performed by world-class organizers and booked in moments.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 mb-14">
              <button
                onClick={handleCTA}
                className="h-12 px-8 text-[13px] font-bold uppercase tracking-widest text-white transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_24px_rgba(26,140,255,0.45)]"
                style={{ background: '#1a8cff', borderRadius: 2 }}
              >
                Browse Events →
              </button>
              <button
                onClick={() => router.push('/events')}
                className="h-12 px-8 text-[13px] font-semibold uppercase tracking-widest text-white transition-all duration-200 hover:border-[#1a8cff] hover:text-[#1a8cff]"
                style={{ border: '1px solid rgba(255,255,255,0.25)', borderRadius: 2, background: 'transparent' }}
              >
                View Categories
              </button>
            </div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-wrap gap-8"
            >
              {stats.map(({ value, label }) => (
                <div key={label}>
                  <p className="text-xl font-bold text-white">{value}</p>
                  <p className="text-[11px] uppercase tracking-widest mt-0.5" style={{ color: '#8a8fa8' }}>{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {showLogin  && <LoginModal  onClose={() => setShowLogin(false)}  onSwitchToSignup={() => { setShowLogin(false);  setShowSignup(true); }} />}
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} onSwitchToLogin={() => { setShowSignup(false); setShowLogin(true);  }} />}
    </>
  );
}
