"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, ArrowRight } from "lucide-react";

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({
    days: 45,
    hours: 12,
    minutes: 30,
    seconds: 0,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const TimeBox = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3 min-w-[70px]">
        <span className="text-3xl md:text-4xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
          {value.toString().padStart(2, "0")}
        </span>
      </div>
      <span className="text-xs text-white/60 mt-2 uppercase tracking-wider">{label}</span>
    </div>
  );

  return (
    <div className="flex items-center gap-3 md:gap-4">
      <TimeBox value={timeLeft.days} label="Days" />
      <span className="text-2xl text-white/40">:</span>
      <TimeBox value={timeLeft.hours} label="Hours" />
      <span className="text-2xl text-white/40">:</span>
      <TimeBox value={timeLeft.minutes} label="Minutes" />
      <span className="text-2xl text-white/40">:</span>
      <TimeBox value={timeLeft.seconds} label="Seconds" />
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#FFD700]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#FF6B35]/10 rounded-full blur-[100px]" />
      
      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '100px 100px'
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
          <span className="flex h-2 w-2 rounded-full bg-[#FFD700] animate-pulse" />
          <span className="text-sm text-white/80">March 15-17, 2025 • San Francisco</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight font-[family-name:var(--font-space-grotesk)]">
          Eventix{" "}
          <span className="gradient-text">2025</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-white/60 mb-4 max-w-3xl mx-auto">
          Eventix brings together all the world events at one place
        </p>
        <p className="text-base text-white/50 mb-10 max-w-2xl mx-auto">
          Discover, explore, and connect with global events. From tech conferences to creative workshops, find your next experience.
        </p>

        {/* Countdown Timer */}
        <div className="mb-12">
          <p className="text-sm text-white/40 mb-4 uppercase tracking-widest">Event Starts In</p>
          <CountdownTimer />
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-8 py-6 text-lg group"
            asChild
          >
            <Link href="#register">
              Get Tickets Now
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10 rounded-full px-8 py-6 text-lg"
            asChild
          >
            <Link href="#about">Learn More</Link>
          </Button>
        </div>

        {/* Event Info Pills */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-white/50">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#FFD700]" />
            <span>March 15-17, 2025</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#FF6B35]" />
            <span>Moscone Center, San Francisco</span>
          </div>
        </div>
      </div>
    </section>
  );
}
