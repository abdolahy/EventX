'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { eventsApi, type BackendEvent } from '@/lib/api';
import { getInterestImage } from '@/lib/interests';

const features = [
  { title: 'Verified Organizers', desc: 'Every organizer is vetted. Only trusted event hosts with proven track records.' },
  { title: 'Instant Confirmation', desc: 'Book in seconds. Your ticket arrives immediately with QR code access.' },
  { title: 'Curated Experiences', desc: 'We hand-pick events so you only see the best in every category.' },
  { title: 'Satisfaction Guaranteed', desc: 'Something wrong? We resolve it. Simple as that.' },
];

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800&auto=format&fit=crop';

function getEventBg(event: BackendEvent) {
  if (event.imageUrl) return event.imageUrl;
  const tag = event.tags?.[0]?.tag;
  return tag ? getInterestImage(tag) : FALLBACK_IMG;
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function About() {
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countRef = useRef(0);

  useEffect(() => {
    eventsApi.list({ limit: 6 }).then(r => setEvents(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const count = events.length;
  countRef.current = count;

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const n = countRef.current;
      if (n > 1) setCurrent(c => (c + 1) % n);
    }, 4000);
  };

  useEffect(() => {
    if (count < 2) return;
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [count]);

  const go = (dir: 1 | -1) => {
    const n = countRef.current;
    if (n < 2) return;
    setCurrent(c => (c + dir + n) % n);
    startTimer();
  };

  const event = events[current];

  return (
    <section style={{ background: 'var(--color-bg-soft)' }} className="py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — event carousel */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative"
            style={{ height: 500 }}
          >
            {loading || !event ? (
              <div className="w-full h-full animate-pulse" style={{ background: 'var(--color-surface)', borderRadius: 2 }} />
            ) : (
              <>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0"
                    style={{ borderRadius: 2, overflow: 'hidden', willChange: 'opacity' }}
                  >
                    <img
                      src={getEventBg(event)}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(8,9,15,0.95) 0%, rgba(8,9,15,0.3) 55%, transparent 100%)' }} />

                    {/* Event info */}
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      {event.tags?.[0]?.tag && (
                        <span
                          className="inline-flex items-center h-6 px-3 text-[10px] font-bold uppercase tracking-widest text-white mb-3"
                          style={{ background: '#1a8cff', borderRadius: 1 }}
                        >
                          {event.tags[0].tag}
                        </span>
                      )}
                      <h3 className="text-xl font-bold text-white mb-2 leading-snug line-clamp-2">{event.title}</h3>
                      <div className="flex items-center gap-4 text-xs" style={{ color: '#8a8fa8' }}>
                        <span>{formatDate(event.startTime)}</span>
                        {event.location && <span>· {event.location}</span>}
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <span className="text-xs font-semibold" style={{ color: event.remainingCapacity === 0 ? '#f87171' : '#4ade80' }}>
                          {event.remainingCapacity === 0 ? 'Sold Out' : event.remainingCapacity != null ? `${event.remainingCapacity} spots left` : 'Open'}
                        </span>
                        <Link
                          href={`/events/${event.id}`}
                          className="h-7 px-4 flex items-center text-[10px] font-bold uppercase tracking-widest text-white hover:brightness-110 transition-all"
                          style={{ background: '#1a8cff', borderRadius: 1 }}
                        >
                          Book Now →
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Arrow controls */}
                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center transition-all hover:brightness-125 cursor-pointer z-20"
                      style={{ background: 'rgba(8,9,15,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 2L4 7l5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center transition-all hover:brightness-125 cursor-pointer z-20"
                      style={{ background: 'rgba(8,9,15,0.7)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 2l5 5-5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>

                    {/* Dot indicators */}
                    <div className="absolute bottom-24 right-6 flex gap-1.5 z-20">
                      {events.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => { setCurrent(i); startTimer(); }}
                          className="transition-all cursor-pointer"
                          style={{
                            width: i === current ? 20 : 6,
                            height: 6,
                            borderRadius: 3,
                            background: i === current ? '#1a8cff' : 'rgba(255,255,255,0.3)',
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}

              </>
            )}
          </motion.div>

          {/* Right — features */}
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
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4"
                >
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
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
