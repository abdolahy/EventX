import Link from "next/link";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-20 border-t border-[var(--color-border)]/40">
      {/* Thin gold accent line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[1px]"
        style={{ background: "linear-gradient(to right, transparent, #c9993a, transparent)" }} />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14">
        {/* Top row: logo + nav */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10 mb-12">
          {/* Brand */}
          <div className="max-w-xs">
            <Link href="/" className="inline-flex items-center gap-1 mb-4">
              <span
                className="text-2xl font-bold tracking-tight"
                style={{
                  fontFamily: "var(--font-page), sans-serif",
                  background: "linear-gradient(135deg, #c9993a, #f0c870)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                EventX
              </span>
              <span className="text-[10px] font-semibold text-[var(--color-accent)]/60 self-end mb-0.5 tracking-widest">.ma</span>
            </Link>
            <p
              className="text-sm text-[var(--color-text-muted)] leading-relaxed"
              style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
            >
              Morocco&apos;s premium event discovery platform. Find conferences,
              workshops, and gatherings that matter.
            </p>
          </div>

          {/* Nav columns */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-10 text-sm">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-accent)] mb-4">Platform</p>
              <ul className="space-y-3">
                <li><Link href="/events" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Browse Events</Link></li>
                <li><Link href="/messages" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Messages</Link></li>
                <li><Link href="/dashboard" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-accent)] mb-4">Organizers</p>
              <ul className="space-y-3">
                <li><Link href="/dashboard/events/create" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Create Event</Link></li>
                <li><Link href="/dashboard/org" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Organization</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-accent)] mb-4">Legal</p>
              <ul className="space-y-3">
                <li><Link href="/privacy-policy" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Privacy</Link></li>
                <li><Link href="/terms" className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors" prefetch>Terms</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom rule + copyright */}
        <div className="border-t border-[var(--color-border)]/30 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--color-text-muted)]/50">
          <span>© {currentYear} EventX.ma — All rights reserved</span>
          <span>
            Built by Abdellah Charik &amp;{" "}
            <a
              href="https://zaid-elb.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)]/70 hover:text-[var(--color-accent)] transition-colors"
            >
              Zaid Elb
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
