'use client';

import { motion } from 'framer-motion';

const features = [
  { title: 'Verified Organizers', desc: 'Every organizer is vetted. Only trusted event hosts with proven track records.' },
  { title: 'Instant Confirmation', desc: 'Book in seconds. Your ticket arrives immediately with QR code access.' },
  { title: 'Curated Experiences', desc: 'We hand-pick events so you only see the best in every category.' },
  { title: 'Satisfaction Guaranteed', desc: 'Something wrong? We resolve it. Simple as that.' },
];

export default function About() {
  return (
    <section style={{ background: 'var(--color-bg-soft)' }} className="py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2070&auto=format&fit=crop"
              alt="EventX craftsmanship"
              className="w-full object-cover"
              style={{ borderRadius: 2, height: 500 }}
            />
            {/* Blue corner accent */}
            <div className="absolute -bottom-4 -right-4 w-24 h-24" style={{ border: '2px solid #1a8cff', borderRadius: 2, opacity: 0.4 }} />
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>
              WHY CHOOSE US
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-10">
              Events are experiences.<br />We treat them that way.
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((f, i) => (
                <div key={i} className="flex gap-4">
                  <div
                    className="shrink-0 w-8 h-8 flex items-center justify-center text-[11px] font-bold"
                    style={{ border: '1px solid #1a8cff', borderRadius: 2, color: '#1a8cff' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white mb-1">{f.title}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#8a8fa8' }}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
