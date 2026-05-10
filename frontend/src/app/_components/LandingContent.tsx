"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Navbar, Footer } from "@/components/landing";

const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });

/* ─── Animated counter ─── */
function useCounter(target: number, duration = 1800) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(ease * target));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

function StatNumber({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const { count, ref } = useCounter(value);
  return (
    <div ref={ref} className="flex flex-col items-center gap-1">
      <span
        className="text-4xl md:text-5xl font-bold"
        style={{ fontFamily: "var(--font-heading), serif", background: "linear-gradient(135deg, #c9993a, #e07840)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
      >
        {count}{suffix}
      </span>
      <span className="text-sm uppercase tracking-widest text-[var(--color-text-muted)]">{label}</span>
    </div>
  );
}

/* ─── Feature card ─── */
function FeatureCard({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="group relative p-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent)]/40 transition-all duration-500 hover:shadow-[0_20px_60px_rgba(201,153,58,0.1)]">
      {/* Top-left ornament */}
      <div className="absolute top-0 left-0 w-16 h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute top-0 left-0 w-[1px] h-8 bg-gradient-to-b from-[var(--color-accent)] to-transparent" />
        <div className="absolute top-0 left-0 w-8 h-[1px] bg-gradient-to-r from-[var(--color-accent)] to-transparent" />
      </div>
      {/* Bottom-right ornament */}
      <div className="absolute bottom-0 right-0 w-16 h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute bottom-0 right-0 w-[1px] h-8 bg-gradient-to-t from-[var(--color-accent)] to-transparent" />
        <div className="absolute bottom-0 right-0 w-8 h-[1px] bg-gradient-to-l from-[var(--color-accent)] to-transparent" />
      </div>

      <div className="text-4xl mb-5">{icon}</div>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-3" style={{ fontFamily: "var(--font-heading), serif" }}>
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
        {body}
      </p>
    </div>
  );
}

/* ─── Floating particle dots (CSS only, no canvas) ─── */
function Starfield() {
  const dots = [
    { x: 12, y: 8, size: 1.5, o: 0.7 }, { x: 28, y: 15, size: 1, o: 0.4 }, { x: 45, y: 6, size: 2, o: 0.6 },
    { x: 62, y: 20, size: 1, o: 0.5 }, { x: 78, y: 10, size: 1.5, o: 0.8 }, { x: 90, y: 25, size: 1, o: 0.3 },
    { x: 5, y: 40, size: 1, o: 0.5 }, { x: 20, y: 55, size: 1.5, o: 0.6 }, { x: 38, y: 48, size: 1, o: 0.4 },
    { x: 55, y: 62, size: 2, o: 0.7 }, { x: 70, y: 45, size: 1, o: 0.5 }, { x: 85, y: 58, size: 1.5, o: 0.6 },
    { x: 15, y: 75, size: 1, o: 0.4 }, { x: 32, y: 82, size: 1.5, o: 0.7 }, { x: 50, y: 90, size: 1, o: 0.5 },
    { x: 68, y: 78, size: 2, o: 0.6 }, { x: 82, y: 88, size: 1, o: 0.3 }, { x: 95, y: 72, size: 1.5, o: 0.5 },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {dots.map((d, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: `${d.size}px`,
            height: `${d.size}px`,
            background: i % 3 === 0 ? "#c9993a" : "#f0e6d0",
            opacity: d.o,
            animation: `pulse ${2 + (i % 4)}s ease-in-out infinite alternate`,
            animationDelay: `${(i * 0.4) % 3}s`,
          }}
        />
      ))}
      <style>{`@keyframes pulse { from { opacity: var(--start, 0.3); } to { opacity: var(--end, 0.8); } }`}</style>
    </div>
  );
}

/* ─── Main page ─── */
export function LandingContent() {
  const [showSignup, setShowSignup] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--color-bg)]">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Ambient radial backgrounds */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        >
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full opacity-20"
            style={{ background: "radial-gradient(ellipse at center, rgba(201,153,58,0.4) 0%, transparent 70%)" }} />
          <div className="absolute top-1/3 right-[10%] w-[400px] h-[400px] rounded-full opacity-10"
            style={{ background: "radial-gradient(ellipse at center, rgba(224,120,64,0.5) 0%, transparent 70%)" }} />
        </div>

        {/* Stars */}
        <Starfield />

        {/* Thin horizontal rule above headline */}
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[var(--color-accent)]" />
            <span className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-accent)] font-semibold">
              eventx.ma · Morocco&apos;s Event Platform
            </span>
            <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[var(--color-accent)]" />
          </div>

          {/* Main headline */}
          <h1
            className="text-6xl sm:text-7xl md:text-8xl lg:text-[96px] font-bold leading-[0.95] tracking-tight text-[var(--color-text)] mb-8"
            style={{ fontFamily: "var(--font-page), sans-serif" }}
          >
            Discover
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #c9993a 0%, #f0c870 40%, #e07840 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              events
            </span>
            <br />
            that move you.
          </h1>

          <p
            className="mx-auto max-w-xl text-lg md:text-xl text-[var(--color-text-muted)] leading-relaxed mb-12"
            style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
          >
            Conferences, workshops, and gatherings across Morocco and beyond.
            One platform to find, book, and experience them all.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/events" prefetch>
              <button className="group relative h-14 px-10 rounded-full font-bold text-[var(--color-accent-contrast)] text-base overflow-hidden transition-all duration-300 hover:scale-105"
                style={{ background: "linear-gradient(135deg, #c9993a, #e07840)" }}>
                <span className="relative z-10 flex items-center gap-2">
                  Explore Events
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: "linear-gradient(135deg, #e07840, #c9993a)" }} />
              </button>
            </Link>
            <button
              className="h-14 px-10 rounded-full font-semibold text-[var(--color-text)] text-base border border-[var(--color-border)] hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-surface)] transition-all duration-300"
              onClick={() => setShowSignup(true)}
            >
              Join the Community
            </button>
          </div>

          {/* Scroll indicator */}
          <div className="flex flex-col items-center gap-2 opacity-40">
            <span className="text-[10px] uppercase tracking-widest text-[var(--color-text-muted)]">Scroll</span>
            <div className="w-[1px] h-10 bg-gradient-to-b from-[var(--color-accent)] to-transparent animate-pulse" />
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[var(--color-surface)]/40" />
        {/* ornament lines */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--color-accent)]/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--color-accent)]/30 to-transparent" />

        <div className="relative max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-3 gap-8 md:gap-16">
            <StatNumber value={50} suffix="+" label="Curated Events" />
            <StatNumber value={5000} suffix="+" label="Attendees" />
            <StatNumber value={12} suffix="+" label="Moroccan Cities" />
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative py-28 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[var(--color-accent)]/60" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-accent)]">Why EventX</span>
              <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[var(--color-accent)]/60" />
            </div>
            <h2
              className="text-4xl md:text-5xl font-bold text-[var(--color-text)] mb-4"
              style={{ fontFamily: "var(--font-page), sans-serif" }}
            >
              Built for meaningful connections
            </h2>
            <p className="max-w-xl mx-auto text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
              Every feature is crafted to make discovering and attending events effortless.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <FeatureCard
              icon="✦"
              title="Verified Events"
              body="Every event goes through a quality check before going live. You'll only see what's worth your time."
            />
            <FeatureCard
              icon="◈"
              title="Real-time Updates"
              body="Instant notifications about schedule changes, new speakers, and exclusive announcements."
            />
            <FeatureCard
              icon="⬡"
              title="Easy to Organize"
              body="Create and manage events with intuitive tools. From intimate workshops to large conferences."
            />
          </div>
        </div>
      </section>

      {/* ── CTA STRIP ── */}
      <section className="relative py-28 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full opacity-15"
            style={{ background: "radial-gradient(ellipse at center, rgba(201,153,58,0.6) 0%, transparent 70%)" }} />
        </div>
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--color-accent)]/20 to-transparent" />

        <div className="relative max-w-2xl mx-auto text-center">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--color-accent)] mb-6">Get started today</p>
          <h2
            className="text-4xl md:text-5xl font-bold text-[var(--color-text)] mb-6 leading-tight"
            style={{ fontFamily: "var(--font-page), sans-serif" }}
          >
            Your next great event
            <br />
            is one click away.
          </h2>
          <p className="text-[var(--color-text-muted)] mb-10" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            Join thousands of people discovering inspiring events across Morocco every day.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              className="h-14 px-10 rounded-full font-bold text-[var(--color-accent-contrast)] text-base transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(201,153,58,0.4)]"
              style={{ background: "linear-gradient(135deg, #c9993a, #e07840)" }}
              onClick={() => setShowSignup(true)}
            >
              Create Free Account
            </button>
            <Link href="/events" prefetch>
              <button className="h-14 px-10 rounded-full font-semibold text-[var(--color-text)] text-base border border-[var(--color-border)] hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-surface)] transition-all duration-300">
                Browse Events
              </button>
            </Link>
          </div>
        </div>
      </section>

      <div className="relative z-10">
        <Footer />
      </div>

      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
