"use client";

import Link from "next/link";

const footerLinks = {
  Event: [
    { name: "About", href: "#about" },
    { name: "Events", href: "/events" },
    { name: "Join", href: "#register" },
  ],
  Support: [
    { name: "Venue", href: "#" },
    { name: "Accessibility", href: "#" },
  ],
  Legal: [
    { name: "Privacy", href: "#" },
    { name: "Terms", href: "#" },
    { name: "Code of Conduct", href: "#" },
  ],
};

// GitHub icon as SVG
const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

const socialLinks = [
  { name: "GitHub", icon: GitHubIcon, href: "#" },
];

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)]/40 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center">
                <span className="text-lg font-bold text-[var(--color-accent-contrast)]">U</span>
              </div>
              <span
                className="text-xl font-bold text-[var(--color-text)] tracking-tight"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Evento
              </span>
            </Link>
            <p
              className="text-sm text-[var(--color-text-muted)] mb-6 max-w-xs leading-relaxed"
              style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
            >
              Evento brings together all the world events at one place. Discover conferences, workshops, and experiences from around the globe.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    className="p-2 rounded-xl bg-[var(--color-surface-soft)] text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-surface)] transition-all"
                    aria-label={social.name}
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4
                className="text-sm font-semibold text-[var(--color-text)] mb-4"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-[var(--color-border)]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--color-text-muted)]/60">
            © 2025 Evento. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-sm text-[var(--color-text-muted)]/60 hover:text-[var(--color-accent)] transition-colors">
              Admin
            </Link>
            <p className="text-sm text-[var(--color-text-muted)]/60">
              Made with passion for global events
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
