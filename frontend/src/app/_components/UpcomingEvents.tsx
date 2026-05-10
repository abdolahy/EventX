'use client';

import { useEffect, useState } from 'react';
import { eventsApi, type BackendEvent } from '@/lib/api';
import { EventCard } from '@/components/events/event-card';
import Link from 'next/link';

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

  return (
    <section className="py-20 bg-gray-900">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white">Upcoming Events</h2>
          <p className="text-gray-400 mt-2">Don't miss out on these exciting events.</p>
        </div>

        {loading ? (
          <div className="text-center text-gray-400">Loading events...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map(event => (
              <EventCard key={event.id} {...event} />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link href="/events">
            <span className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300">
              View All Events
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
