'use client';

import { motion } from 'framer-motion';

const steps = [
  { num: '01', title: 'Browse Events', desc: 'Explore curated events by category, location, or date. Find exactly what you\'re looking for.' },
  { num: '02', title: 'Book Your Spot', desc: 'Secure your ticket in seconds. Instant confirmation with a QR code sent directly to you.' },
  { num: '03', title: 'Attend & Enjoy', desc: 'Show up and experience something unforgettable. We handle everything else.' },
];

export default function HowItWorks() {
  return (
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
  );
}
