// Custom 404 page. Next.js routes here automatically when a
// `notFound()` call fires or the router can't resolve a URL. Uses the
// landing-ui button variant so the 404 feels like part of the
// marketing surface rather than the dashboard.

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { iconRegistry } from "@/design-system/icons/iconRegistry";

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-[var(--color-bg)]" />

      {/* Blue glow accents */}
      <div
        className="absolute top-[20%] left-[15%] h-[450px] w-[450px] pointer-events-none"
        style={{ background: 'rgba(26,140,255,0.06)', filter: 'blur(140px)' }}
      />
      <div
        className="absolute bottom-[15%] right-[10%] h-[400px] w-[400px] pointer-events-none"
        style={{ background: 'rgba(74,168,255,0.05)', filter: 'blur(120px)' }}
      />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(26,140,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(26,140,255,0.3) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center max-w-lg">
        {/* Label */}
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-6" style={{ color: '#1a8cff' }}>
          ERROR
        </p>

        {/* 404 number */}
        <h1
          className="text-[10rem] sm:text-[12rem] font-bold leading-none tracking-tighter select-none"
          style={{
            background: 'linear-gradient(to bottom, #1a8cff, #4aa8ff, rgba(26,140,255,0.3))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          404
        </h1>

        {/* Decorative line */}
        <div
          className="mx-auto my-6 h-px w-24"
          style={{ background: 'linear-gradient(to right, transparent, rgba(26,140,255,0.5), transparent)' }}
        />

        {/* Message */}
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
          Page not found
        </h2>
        <p className="text-base leading-relaxed mb-8" style={{ color: '#8a8fa8' }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        {/* CTA */}
        <Link href="/" prefetch={true}>
          <Button
            size="lg"
            className="font-bold text-white"
            style={{ background: '#1a8cff', borderRadius: 2 }}
          >
            <iconRegistry.home className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        {/* Secondary links */}
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <Link
            href="/events"
            className="transition-colors hover:text-[var(--color-accent)]"
            style={{ color: '#8a8fa8' }}
            prefetch={true}
          >
            Browse Events
          </Link>
          <span style={{ color: 'var(--color-border)' }}>·</span>
          <Link
            href="/dashboard"
            className="transition-colors hover:text-[var(--color-accent)]"
            style={{ color: '#8a8fa8' }}
            prefetch={true}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
