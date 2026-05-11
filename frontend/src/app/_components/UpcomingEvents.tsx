'use client';

import { useEffect, useState } from 'react';
import { eventsApi, type BackendEvent } from '@/lib/api';
import { EventCard } from '@/components/events/event-card';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function UpcomingEvents() {
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await eventsApi.list({ limit: 3 });
        setEvents(response.data);
      } catch (error) {
        console.error('Failed to fetch upcoming events', error);
      }
      setLoading(false);
    };

    fetchEvents();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };

  return (
    <motion.section 
      className="relative z-10 py-20 bg-gray-900 -mt-20"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
    >
      <div className="container mx-auto px-4">
        <motion.div variants={itemVariants} className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white">Upcoming Events</h2>
          <p className="text-gray-400 mt-2">Don't miss out on these exciting events.</p>
        </motion.div>

        {loading ? (
          <div className="text-center text-gray-400">Loading events...</div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
          >
            {events.map(event => (
              <motion.div key={event.id} variants={itemVariants}>
                <EventCard {...event} />
              </motion.div>
            ))}
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="text-center mt-12">
          <Link href="/events">
            <span className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300">
              View All Events
            </span>
          </Link>
        </motion.div>
      </div>
    </motion.section>
  );
}
