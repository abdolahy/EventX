"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, Star } from "lucide-react";

const tiers = [
  {
    name: "General",
    price: 299,
    description: "Perfect for individual attendees",
    features: [
      "Full conference access",
      "All keynotes & sessions",
      "Networking app access",
      "Coffee & lunch included",
      "Digital attendee kit",
    ],
    popular: false,
    cta: "Get Tickets",
  },
  {
    name: "VIP",
    price: 599,
    description: "Enhanced experience with perks",
    features: [
      "Everything in General",
      "Priority seating",
      "VIP networking lounge",
      "Speaker meet & greet",
      "Exclusive after-party",
      "Recorded sessions access",
    ],
    popular: true,
    cta: "Get VIP Pass",
  },
  {
    name: "Premium",
    price: 999,
    description: "Ultimate conference experience",
    features: [
      "Everything in VIP",
      "1-on-1 speaker sessions",
      "Private workshop access",
      "Hotel accommodation",
      "Airport transfers",
      "Concierge support",
    ],
    popular: false,
    cta: "Go Premium",
  },
];

export function PricingSection() {
  return (
    <section id="tickets" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Choose Your <span className="gradient-text">Experience</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Select the ticket tier that fits your needs. All passes include full conference access.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {tiers.map((tier, index) => (
            <div
              key={index}
              className={`relative rounded-2xl p-8 ${
                tier.popular
                  ? "bg-gradient-to-b from-white/10 to-white/5 border-2 border-[#FFD700]"
                  : "glass-card"
              }`}
            >
              {/* Popular Badge */}
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    Most Popular
                  </div>
                </div>
              )}

              {/* Header */}
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-white mb-2">{tier.name}</h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-white">${tier.price}</span>
                </div>
                <p className="text-white/50 text-sm mt-2">{tier.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {tier.features.map((feature, fIndex) => (
                  <li key={fIndex} className="flex items-start gap-3">
                    <Check className={`h-5 w-5 shrink-0 ${tier.popular ? "text-[#FFD700]" : "text-white/60"}`} />
                    <span className="text-white/80 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                className={`w-full rounded-full font-bold py-6 ${
                  tier.popular
                    ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C]"
                    : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                }`}
                asChild
              >
                <Link href="#register">{tier.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
