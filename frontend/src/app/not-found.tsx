// Custom 404 page. Next.js routes here automatically when a
// `notFound()` call fires or the router can't resolve a URL. Uses the
// landing page's "humble" button variant so the 404 feels like part of
// the marketing surface rather than the dashboard.

import Link from "next/link";
import { HumbleButton } from "@/components/humble/ui/button";
import { HomeIcon } from "@/components/humble/ui/icons";

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-[var(--color-bg)]" />

      {/* Warm glow accents */}
      <div className="absolute top-[20%] left-[15%] h-[450px] w-[450px] rounded-full bg-[var(--color-accent)]/6 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[15%] right-[10%] h-[400px] w-[400px] rounded-full bg-[var(--color-accent-strong)]/5 blur-[120px] pointer-events-none" />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(238,227,214,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(238,227,214,0.2) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center max-w-lg">
        {/* 404 number */}
        <h1
          className="text-[10rem] sm:text-[12rem] font-bold leading-none tracking-tighter bg-gradient-to-b from-[var(--color-accent)] via-[var(--color-accent-strong)] to-[var(--color-accent)]/30 bg-clip-text text-transparent select-none"
          style={{ fontFamily: "var(--font-heading), serif" }}
        >
          404
        </h1>

        {/* Decorative line */}
        <div className="mx-auto my-6 h-px w-24 bg-gradient-to-r from-transparent via-[var(--color-accent)]/50 to-transparent" />

        {/* Message */}
        <h2
          className="text-2xl sm:text-3xl font-bold text-[var(--color-text)] mb-3"
          style={{ fontFamily: "var(--font-heading), serif" }}
        >
          Page not found
        </h2>
        <p
          className="text-[var(--color-text-muted)] text-base leading-relaxed mb-8"
          style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        {/* CTA */}
        <Link href="/" prefetch={true}>
          <HumbleButton purpose="default" size="lg" className="rounded-full px-8 text-base">
            <HomeIcon className="h-4 w-4" />
            Back to Home
          </HumbleButton>
        </Link>

        {/* Secondary links */}
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <Link
            href="/events"
            className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent)]"
            prefetch={true}
          >
            Browse Events
          </Link>
          <span className="text-[var(--color-border)]">·</span>
          <Link
            href="/dashboard"
            className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent)]"
            prefetch={true}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
