"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ArrowRight, Globe2, Ticket, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TimeBoxProps {
  value: number;
  label: string;
}

function TimeBox({ value, label }: TimeBoxProps) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-center">
      <span className="text-3xl md:text-4xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
        {value.toString().padStart(2, "0")}
      </span>
      <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/55">{label}</p>
    </div>
  );
}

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

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <TimeBox value={timeLeft.days} label="Days" />
      <TimeBox value={timeLeft.hours} label="Hours" />
      <TimeBox value={timeLeft.minutes} label="Minutes" />
      <TimeBox value={timeLeft.seconds} label="Seconds" />
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen overflow-hidden pt-28 pb-16">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute -top-20 left-[10%] h-[420px] w-[420px] rounded-full bg-[#FFD700]/15 blur-[110px]" />
      <div className="absolute top-[18%] right-[8%] h-[380px] w-[380px] rounded-full bg-[#FF6B35]/15 blur-[110px]" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "88px 88px",
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8">
        <div className="text-center lg:text-left">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#FFD700]" />
            <span className="text-sm text-white/85">Live from 1337 Agora</span>
          </div>

          <h1 className="font-[family-name:var(--font-space-grotesk)] text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
            Discover events that
            <span className="block gradient-text">actually match you</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/70 lg:mx-0 lg:text-xl">
            Eventix helps you find conferences, workshops, communities, and meetups tailored to your interests and location.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button
              asChild
              className="h-12 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] px-7 text-base font-bold text-[#0A0F1C] hover:opacity-90"
            >
              <Link href="/events">
                Explore Events
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-12 rounded-full border-white/20 bg-white/5 px-7 text-base text-white hover:bg-white/10"
            >
              <Link href="#events">See Featured Picks</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/75">
              <Globe2 className="h-4 w-4 text-[#00D9FF]" />
              <span>120+ cities</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/75">
              <Ticket className="h-4 w-4 text-[#FFD700]" />
              <span>Instant booking</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/75">
              <UsersRound className="h-4 w-4 text-[#A855F7]" />
              <span>Active communities</span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-3xl border border-white/10 p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-white/45">Next global wave</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
            Discover Events <span className="gradient-text">Worldwide</span>
          </h2>
          <p className="mt-3 text-sm text-white/65">
            New sessions, conferences, and workshops are added daily across tech, design, and entrepreneurship.
          </p>

          <div className="mt-6">
            <CountdownTimer />
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
              <p className="text-xl font-bold text-white">50+</p>
              <p className="text-xs uppercase tracking-wider text-white/55">Featured</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
              <p className="text-xl font-bold text-white">5k+</p>
              <p className="text-xs uppercase tracking-wider text-white/55">Attendees</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
              <p className="text-xl font-bold text-white">24/7</p>
              <p className="text-xs uppercase tracking-wider text-white/55">Discovery</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
