"use client";

import Link from "next/link";
import { Music, Briefcase, Palette, UtensilsCrossed, Heart, Trophy, GraduationCap, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const categories = [
  { name: "Music", icon: Music, color: "from-[#ff4ecd] to-[#a855f7]", events: "2,450" },
  { name: "Business", icon: Briefcase, color: "from-[#6366f1] to-[#8b5cf6]", events: "1,230" },
  { name: "Art", icon: Palette, color: "from-[#f472b6] to-[#ff4ecd]", events: "890" },
  { name: "Food", icon: UtensilsCrossed, color: "from-[#fb923c] to-[#f472b6]", events: "1,567" },
  { name: "Health", icon: Heart, color: "from-[#22d3ee] to-[#6366f1]", events: "756" },
  { name: "Sports", icon: Trophy, color: "from-[#f87171] to-[#fb923c]", events: "2,100" },
  { name: "Education", icon: GraduationCap, color: "from-[#a855f7] to-[#6366f1]", events: "1,890" },
  { name: "Tech", icon: Zap, color: "from-[#8b5cf6] to-[#22d3ee]", events: "3,200" },
];

export function CategoriesSection() {
  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
            Browse by <span className="gradient-text">Category</span>
          </h2>
          <p className="text-white/60 max-w-xl mx-auto">
            Find events that match your interests from our diverse range of categories
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.name}
                href={`/events?category=${category.name.toLowerCase()}`}
                className="group relative p-6 rounded-3xl glass-card hover:scale-105 transition-all duration-300 border border-white/5"
              >
                {/* Gradient Background on Hover */}
                <div
                  className={cn(
                    "absolute inset-0 rounded-3xl bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300",
                    category.color
                  )}
                />

                <div className="relative">
                  {/* Icon */}
                  <div
                    className={cn(
                      "h-12 w-12 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-4 shadow-lg",
                      category.color
                    )}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>

                  {/* Text */}
                  <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-[#ff4ecd] transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-white/50">{category.events} events</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
