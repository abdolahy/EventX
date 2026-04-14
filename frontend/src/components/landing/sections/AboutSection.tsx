"use client";

import { Check } from "lucide-react";
import Image from "next/image";

const highlights = [
  "Curated event recommendations based on your interests",
  "Real-time seat availability and instant booking flow",
  "Verified organizers and community-led experiences",
  "Global + local discovery in one streamlined feed",
  "Built-in chat and updates for each event",
  "Mobile-friendly experience from signup to booking",
];

export function AboutSection() {
  return (
    <section id="about" className="py-24 relative">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm md:p-10 lg:p-12">
          {/* Text Content */}
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/50">Why Eventix</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              All World Events{" "}
              <span className="gradient-text">In One Place</span>
            </h2>
            <p className="text-lg text-white/60 mb-8 leading-relaxed">
              Eventix is your gateway to global experiences. Discover conferences, workshops, and events from around the world. Connect with communities, learn new skills, and find events that match your passions.
            </p>

            {/* Highlights */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {highlights.map((highlight, index) => (
                <div key={index} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3.5 w-3.5 text-[#0A0F1C]" />
                  </div>
                  <span className="text-sm text-white/80">{highlight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Image/Visual */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border border-white/10">
              <Image
                src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop"
                alt="Conference audience"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C]/80 via-transparent to-transparent" />
            </div>
            {/* Floating Stats */}
            <div className="absolute -bottom-6 -left-6 bg-[#0A0F1C] border border-white/10 rounded-2xl p-6 shadow-2xl">
              <p className="text-4xl font-bold gradient-text mb-1">5,000+</p>
              <p className="text-sm text-white/60">Attendees</p>
            </div>
            <div className="absolute -top-6 -right-6 bg-[#0A0F1C] border border-white/10 rounded-2xl p-6 shadow-2xl">
              <p className="text-4xl font-bold gradient-text-blue mb-1">50+</p>
              <p className="text-sm text-white/60">Events</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
