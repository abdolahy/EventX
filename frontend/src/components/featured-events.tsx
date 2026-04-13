"use client";

import Link from "next/link";
import { EventCard } from "./event-card";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const featuredEvents = [
  {
    id: "1",
    title: "Neon Nights Music Festival 2024",
    description: "The biggest electronic music festival of the year featuring top DJs from around the world.",
    image: "https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=800&h=600&fit=crop",
    date: "Dec 15, 2024",
    time: "8:00 PM",
    location: "Central Park, New York",
    price: 89,
    attendees: 1250,
    capacity: 2000,
    category: "Music",
    organizer: {
      name: "BeatBox Events",
      logo: "/",
    },
    featured: true,
  },
  {
    id: "2",
    title: "Tech Summit 2024: Future of AI",
    description: "Join industry leaders discussing the latest in artificial intelligence and machine learning.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop",
    date: "Jan 20, 2025",
    time: "9:00 AM",
    location: "Convention Center, San Francisco",
    price: 299,
    attendees: 450,
    capacity: 500,
    category: "Tech",
    organizer: {
      name: "TechForward",
      logo: "/",
    },
    featured: true,
  },
  {
    id: "3",
    title: "Modern Art Exhibition: Visions",
    description: "Explore contemporary art from emerging artists around the globe.",
    image: "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=800&h=600&fit=crop",
    date: "Jan 10, 2025",
    time: "10:00 AM",
    location: "Metropolitan Gallery, London",
    price: 25,
    attendees: 180,
    capacity: 300,
    category: "Art",
    organizer: {
      name: "ArtSpace",
      logo: "/",
    },
    featured: false,
  },
  {
    id: "4",
    title: "Startup Pitch Night: Winter Edition",
    description: "Watch innovative startups pitch to top investors and VCs.",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=600&fit=crop",
    date: "Dec 22, 2024",
    time: "6:00 PM",
    location: "Innovation Hub, Austin",
    price: 0,
    attendees: 95,
    capacity: 150,
    category: "Business",
    organizer: {
      name: "StartupAustin",
      logo: "/",
    },
    featured: false,
  },
];

export function FeaturedEvents() {
  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
              Featured <span className="gradient-text">Events</span>
            </h2>
            <p className="text-white/60 max-w-xl">
              Discover our handpicked selection of the most exciting events happening near you
            </p>
          </div>
          <Button
            variant="ghost"
            className="hidden sm:flex items-center gap-2 text-[#ff4ecd] hover:text-[#ff4ecd]/80 hover:bg-[#ff4ecd]/10 rounded-full"
            asChild
          >
            <Link href="/events">
              View All Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredEvents.map((event) => (
            <EventCard key={event.id} {...event} />
          ))}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-8 text-center sm:hidden">
          <Button
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10 rounded-full"
            asChild
          >
            <Link href="/events">View All Events</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
