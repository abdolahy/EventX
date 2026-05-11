'use client';

import { useEffect, useState } from 'react';
import { eventsApi, type BackendEvent } from '@/lib/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { EventCard } from '@/components/events/event-card';

const categories = [
  { label: 'Conferences', img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800&auto=format&fit=crop', desc: 'Industry leaders, keynotes & panels' },
  { label: 'Workshops',   img: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop', desc: 'Hands-on skills and masterclasses' },
  { label: 'Concerts',    img: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop', desc: 'Live music from world-class artists' },
];

export function UpcomingEvents() {
  const [events, setEvents]   = useState<BackendEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsApi.list({ limit: 3 }).then(r => setEvents(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* ── Categories ── */}
      <section style={{ background: 'var(--color-bg)' }} className="py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-14"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>WHAT WE OFFER</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-white">Events tailored to<br />your interests.</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Link href="/events" className="group block relative overflow-hidden" style={{ borderRadius: 2, height: 340 }}>
                  <img
                    src={cat.img}
                    alt={cat.label}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(8,9,15,0.9) 0%, rgba(8,9,15,0.3) 60%, transparent 100%)' }} />
                  {/* Blue tag */}
                  <div className="absolute top-4 left-4 h-6 px-3 flex items-center text-[10px] font-bold uppercase tracking-widest text-white" style={{ background: '#1a8cff', borderRadius: 1 }}>
                    EXPLORE
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-xl font-bold text-white mb-1">{cat.label}</h3>
                    <p className="text-sm" style={{ color: '#8a8fa8' }}>{cat.desc}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Upcoming Events ── */}
      <section style={{ background: 'var(--color-bg-soft)' }} className="py-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-end justify-between mb-14 flex-wrap gap-6"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>UPCOMING</p>
              <h2 className="text-4xl sm:text-5xl font-bold text-white">Don't miss out.</h2>
            </div>
            <Link
              href="/events"
              className="h-11 px-7 flex items-center text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:brightness-110"
              style={{ background: '#1a8cff', borderRadius: 2 }}
            >
              View All Events →
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 animate-pulse rounded" style={{ background: 'var(--color-surface)' }} />
              ))}
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <EventCard {...event} />
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-center py-16" style={{ color: '#8a8fa8' }}>Events coming soon — check back shortly.</p>
          )}
        </div>
      </section>
    </>
  );
}
