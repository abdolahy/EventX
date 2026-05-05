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
            <Link href="/" className="flex items-center mb-4" prefetch={true}>
              <span
                className="text-lg font-bold text-[var(--color-text)] tracking-tight"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                EventX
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
                  prefetch={true}
                >
                  Browse Events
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
                  prefetch={true}
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                  prefetch={true}
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                  prefetch={true}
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
              © {currentYear} EventX. All rights reserved.
            </p>
            <p className="text-sm text-[var(--color-text-muted)]/60">
              Credit: Abdellah Charik &amp;{" "}
              <a
                href="https://zaid-elb.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-accent)] hover:underline"
              >
                Zaid Elb
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
