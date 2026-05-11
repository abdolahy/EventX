'use client';

import { motion } from 'framer-motion';

const steps = [
  { num: '01', title: 'Browse Events', desc: 'Explore curated events by category, location, or date. Find exactly what you\'re looking for.' },
  { num: '02', title: 'Book Your Spot', desc: 'Secure your ticket in seconds. Instant confirmation with a QR code sent directly to you.' },
  { num: '03', title: 'Attend & Enjoy', desc: 'Show up and experience something unforgettable. We handle everything else.' },
];

const testimonials = [
  { stars: 5, text: 'Absolutely seamless experience. Found an incredible workshop and booked it in under a minute. Highly recommend.', name: 'Sara M.', role: 'UX Designer' },
  { stars: 5, text: 'The event quality on EventX is unmatched. Every organizer I\'ve encountered has been world-class and professional.', name: 'Karim B.', role: 'Startup Founder' },
  { stars: 5, text: 'Trusted EventX with our annual conference booking and they delivered concours-level results. We\'ll be back.', name: 'Yasmine A.', role: 'Event Manager' },
];

export default function HowItWorks() {
  return (
    <>
      {/* ── How It Works ── */}
      <section style={{ background: 'var(--color-bg)' }} className="py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>HOW IT WORKS</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-white">Three steps to<br />a flawless experience.</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px" style={{ background: 'var(--color-border)' }}>
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="p-10"
                style={{ background: 'var(--color-bg)' }}
              >
                <div
                  className="w-12 h-12 flex items-center justify-center text-sm font-bold mb-8"
                  style={{ border: '1px solid #1a8cff', borderRadius: 2, color: '#1a8cff' }}
                >
                  {step.num}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#8a8fa8' }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section style={{ background: 'var(--color-bg-soft)' }} className="py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>TESTIMONIALS</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-white">Trusted by event-goers<br />and everyday explorers.</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-8"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <span key={j} style={{ color: '#1a8cff' }}>★</span>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-white mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-6" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: '#1a8cff' }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs" style={{ color: '#8a8fa8' }}>{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
