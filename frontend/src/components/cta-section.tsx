"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#ff4ecd]/10 via-[#a855f7]/10 to-[#6366f1]/10" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />

          {/* Content */}
          <div className="relative glass rounded-3xl p-8 sm:p-12 lg:p-16 text-center border border-white/10">
            {/* Glow Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ff4ecd]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative max-w-2xl mx-auto">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 border border-white/10">
                <Sparkles className="h-4 w-4 text-[#ff4ecd]" />
                <span className="text-sm text-white/80">For Organizers</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 tracking-tight">
                Ready to Host Your{" "}
                <span className="gradient-text">Next Event?</span>
              </h2>
              <p className="text-lg text-white/60 mb-8">
                Join thousands of organizers using Eventide to sell tickets, manage attendees, 
                and grow their community. Start hosting in minutes.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-[#ff4ecd] to-[#a855f7] hover:opacity-90 text-white px-8 rounded-full font-medium"
                  asChild
                >
                  <Link href="/organizations/create">
                    Create Event
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10 px-8 rounded-full font-medium"
                  asChild
                >
                  <Link href="/contact">Contact Sales</Link>
                </Button>
              </div>

              {/* Stats */}
              <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-3 gap-8">
                <div>
                  <p className="text-3xl font-bold gradient-text">50K+</p>
                  <p className="text-sm text-white/50 mt-1">Events Hosted</p>
                </div>
                <div>
                  <p className="text-3xl font-bold gradient-text">2M+</p>
                  <p className="text-sm text-white/50 mt-1">Tickets Sold</p>
                </div>
                <div>
                  <p className="text-3xl font-bold gradient-text">10K+</p>
                  <p className="text-sm text-white/50 mt-1">Organizers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
