"use client";

// Marketing landing page (route "/").
//
// Three visual layers stacked on top of each other:
//   1. VideoBackground  — looping hero videos behind everything,
//   2. Hero + countdown + feature cards + CTAs — the main pitch,
//   3. SignupModal      — opened from a CTA, rendered via portal.
//
// This is the only page that uses the "humble" component variants;
// the rest of the app runs on the shadcn/DS surface.

import Link from "next/link";
import { useState, useEffect } from "react";
import { VideoBackground } from "@/components/humble/video-background";
import { HumbleButton } from "@/components/humble/ui/button";
import { HumbleCard } from "@/components/humble/ui/card";
import { ArrowRightIcon, ValidateIcon, PostIcon, AddIcon } from "@/components/humble/ui/icons";
import {
  Navbar,
  Footer,
} from "@/components/landing";
import { SignupModal } from "@/components/SignupModal";

/* ─── Countdown ─── */

interface TimeBoxProps {
  value: number;
  label: string;
}

function TimeBox({ value, label }: TimeBoxProps) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/60 backdrop-blur-sm px-4 py-3 text-center">
      <span className="text-3xl md:text-4xl font-bold text-[var(--color-text)]" style={{ fontFamily: "var(--font-heading), serif" }}>
        {value.toString().padStart(2, "0")}
      </span>
      <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">{label}</p>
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
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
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

/* ─── Feature Card ─── */

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <HumbleCard className="surface group p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent)]/15 text-[var(--color-accent)] transition-colors group-hover:bg-[var(--color-accent)]/25">
        {icon}
      </div>
      <h3
        className="mt-4 text-lg font-bold text-[var(--color-text)]"
        style={{ fontFamily: "var(--font-heading), serif" }}
      >
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
        {description}
      </p>
    </HumbleCard>
  );
}

/* ─── Stat Pill ─── */

function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/50 backdrop-blur-sm p-4 text-center">
      <span className="text-2xl font-bold text-[var(--color-accent-strong)]" style={{ fontFamily: "var(--font-heading), serif" }}>
        {value}
      </span>
      <span className="mt-1 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{label}</span>
    </div>
  );
}

/* ─── Main Page ─── */

export default function Home() {
  const [showSignup, setShowSignup] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Video Background */}
      <VideoBackground />

      {/* Nav */}
      <Navbar />

      {/* Content sits above the video */}
      <main className="relative z-10">
        {/* ── Hero Section ── */}
        <section className="relative min-h-screen flex items-center pt-20 pb-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:px-8">
            {/* Left Column */}
            <div className="text-center lg:text-left">
              {/* Badge */}
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/40 backdrop-blur-md px-4 py-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--color-accent)]" />
                <span className="text-sm text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                  Premium Event Platform
                </span>
              </div>

              {/* Heading */}
              <h1
                className="text-5xl font-bold leading-[1.1] tracking-tight text-[var(--color-text)] sm:text-6xl lg:text-7xl"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Discover events that{" "}
                <span className="block bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
                  truly inspire
                </span>
              </h1>

              {/* Subtitle */}
              <p
                className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[var(--color-text-muted)] lg:mx-0 lg:text-xl"
                style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
              >
                A warm, curated platform for conferences, workshops, and gatherings.
                Find your next transformative experience.
              </p>

              {/* CTA Buttons */}
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link href="/events">
                  <HumbleButton purpose="default" size="lg" className="rounded-full px-7 text-base">
                    Explore Events
                    <ArrowRightIcon className="ml-1 h-4 w-4" />
                  </HumbleButton>
                </Link>
                <HumbleButton
                  purpose="neutral"
                  size="lg"
                  className="rounded-full px-7 text-base bg-[var(--color-surface)]/50 backdrop-blur-sm"
                  onClick={() => setShowSignup(true)}
                >
                  Join Community
                </HumbleButton>
              </div>

              {/* Feature pills */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                {[
                  { icon: "🌍", label: "120+ cities" },
                  { icon: "🎟️", label: "Instant booking" },
                  { icon: "👥", label: "Active communities" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/40 backdrop-blur-sm px-3 py-1.5 text-sm text-[var(--color-text-muted)]"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column – Countdown card */}
            <div className="surface rounded-3xl p-6 md:p-8 backdrop-blur-md bg-[var(--color-surface)]/70">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Next featured event</p>
              <h2
                className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] md:text-3xl"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Discover Events{" "}
                <span className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
                  Worldwide
                </span>
              </h2>
              <p className="mt-3 text-sm text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                New sessions, conferences, and workshops are added daily across tech, design, and entrepreneurship.
              </p>

              <div className="mt-6">
                <CountdownTimer />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <StatPill value="50+" label="Featured" />
                <StatPill value="5k+" label="Attendees" />
                <StatPill value="24/7" label="Discovery" />
              </div>
            </div>
          </div>
        </section>

        {/* ── Features Section ── */}
        <section className="relative py-20">
          {/* Section background */}
          <div className="absolute inset-0 bg-[var(--color-bg)]/80 backdrop-blur-sm" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="inline-flex rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-text-muted)]">
                Why Evento
              </span>
              <h2
                className="mt-4 text-3xl font-bold text-[var(--color-text)] sm:text-4xl"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Built for meaningful connections
              </h2>
              <p className="mt-3 mx-auto max-w-2xl text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                Every feature is designed to make discovering and participating in events effortless and premium.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard
                icon={<ValidateIcon className="h-6 w-6" />}
                title="Verified Events"
                description="Every event is validated by our team to ensure quality and authenticity before it goes live."
              />
              <FeatureCard
                icon={<PostIcon className="h-6 w-6" />}
                title="Real-time Updates"
                description="Get instant notifications about schedule changes, new speakers, and exclusive announcements."
              />
              <FeatureCard
                icon={<AddIcon className="h-6 w-6" />}
                title="Easy Organization"
                description="Create and manage events with our intuitive tools. From small meetups to large conferences."
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>

      {/* Signup Modal */}
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
