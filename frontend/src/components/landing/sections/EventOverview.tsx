"use client";

import { Calendar, MapPin, Sparkles } from "lucide-react";

const details = [
  {
    icon: Calendar,
    title: "March 15-17, 2025",
    subtitle: "3 Full Days",
    description: "Friday through Sunday packed with keynotes, workshops, and networking events.",
    color: "from-[#FFD700] to-[#FF6B35]",
  },
  {
    icon: MapPin,
    title: "Moscone Center",
    subtitle: "San Francisco, CA",
    description: "World-class venue in the heart of Silicon Valley with easy transit access.",
    color: "from-[#00D9FF] to-[#0099CC]",
  },
  {
    icon: Sparkles,
    title: "Tech Conference",
    subtitle: "AI & Innovation Focus",
    description: "Explore cutting-edge AI, machine learning, and next-gen technologies.",
    color: "from-[#A855F7] to-[#6366F1]",
  },
];

export function EventOverview() {
  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {details.map((detail, index) => {
            const Icon = detail.icon;
            return (
              <div
                key={index}
                className="group relative p-8 rounded-2xl glass-card hover:scale-[1.02] transition-all duration-300"
              >
                {/* Icon */}
                <div
                  className={`h-14 w-14 rounded-xl bg-gradient-to-br ${detail.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}
                >
                  <Icon className="h-7 w-7 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-white mb-1">{detail.title}</h3>
                <p className="text-sm text-white/60 mb-3">{detail.subtitle}</p>
                <p className="text-white/50 text-sm leading-relaxed">{detail.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
