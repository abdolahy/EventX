"use client";

import { Calendar, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const events = [
  {
    title: "AI Summit 2025",
    date: "March 15, 2025",
    location: "Main Hall",
    attendees: 2500,
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=250&fit=crop",
    category: "AI & Tech",
  },
  {
    title: "Startup Pitch Night",
    date: "March 16, 2025",
    location: "Auditorium B",
    attendees: 1200,
    image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=250&fit=crop",
    category: "Startup",
  },
  {
    title: "DevOps Workshop",
    date: "March 16, 2025",
    location: "Workshop Room 1",
    attendees: 500,
    image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400&h=250&fit=crop",
    category: "Workshop",
  },
  {
    title: "Design Systems",
    date: "March 17, 2025",
    location: "Creative Lab",
    attendees: 800,
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=250&fit=crop",
    category: "Design",
  },
  {
    title: "Blockchain Expo",
    date: "March 17, 2025",
    location: "Expo Center",
    attendees: 1800,
    image: "https://images.unsplash.com/photo-1639762681485-074b7f7ba937?w=400&h=250&fit=crop",
    category: "Blockchain",
  },
  {
    title: "Closing Gala",
    date: "March 17, 2025",
    location: "Grand Ballroom",
    attendees: 3000,
    image: "https://images.unsplash.com/photo-1519671482749-fd09be36cce9?w=400&h=250&fit=crop",
    category: "Networking",
  },
];

export function EventsSection() {
  return (
    <section id="events" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Featured <span className="gradient-text">Events</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Discover the most exciting sessions, workshops, and networking events
          </p>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <div
              key={index}
              className="group relative rounded-2xl overflow-hidden glass-card hover:scale-[1.02] transition-all duration-300"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] via-[#0A0F1C]/30 to-transparent" />
                
                {/* Category Badge */}
                <div className="absolute top-3 left-3">
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] text-xs font-bold">
                    {event.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="text-lg font-bold text-white mb-3 group-hover:gradient-text transition-all">
                  {event.title}
                </h3>
                
                <div className="space-y-2 text-sm text-white/60">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#FFD700]" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#FF6B35]" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-white/40" />
                    <span>{event.attendees.toLocaleString()} attending</span>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  className="w-full mt-4 text-[#FFD700] hover:text-[#FF6B35] hover:bg-white/5 font-medium"
                  asChild
                >
                  <Link href="#register">Register Now</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
