import Link from "next/link";
import { HumbleButton } from "@/components/humble/ui/button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Dashboard", href: "/dashboard" },
];

export function HumbleSiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)]/40 bg-[var(--color-bg)]/60 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="min-w-0">
          <Link href="/" className="font-display-humble block truncate text-2xl font-bold leading-tight text-[var(--color-text)]">
            Evento
          </Link>
          <p className="font-body-humble text-xs text-[var(--color-text-muted)]">
            Premium event platform
          </p>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 text-sm font-semibold lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link href="/login">
            <HumbleButton purpose="ghost" size="sm">
              Login
            </HumbleButton>
          </Link>
          <Link href="/signup">
            <HumbleButton purpose="default" size="sm">
              Join
            </HumbleButton>
          </Link>
        </div>
      </div>
    </header>
  );
}
