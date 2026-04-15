// Site-wide footer. Purely static — brand blurb, three link columns,
// a copyright line with the current year, and legal pages. Rendered
// at the bottom of most pages via the landing barrel import.

import Link from "next/link";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border)]/40 bg-[var(--color-bg)]/80 backdrop-blur-sm mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center">
                <span className="text-lg font-bold text-[var(--color-accent-contrast)]">U</span>
              </div>
              <span
                className="text-lg font-bold text-[var(--color-text)] tracking-tight"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Evento
              </span>
            </Link>
            <p
              className="text-sm text-[var(--color-text-muted)] leading-relaxed"
              style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
            >
              Discover and attend amazing events. A warm, premium platform for meaningful connections.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3
              className="font-semibold text-[var(--color-text)] mb-4 text-sm"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Product
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/events"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Browse Events
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3
              className="font-semibold text-[var(--color-text)] mb-4 text-sm"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Legal
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[var(--color-border)]/40 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[var(--color-text-muted)]/60">
              © {currentYear} Evento. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
