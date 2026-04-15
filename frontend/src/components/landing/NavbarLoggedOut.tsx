"use client";

// Public-facing navbar used when no one is signed in. Main purpose is
// to surface the Login / Sign up modals; both are rendered through a
// React portal so their fixed-position backdrops escape any
// `transform` ancestors in the landing page.

import Link from "next/link";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { SignupModal } from "@/components/SignupModal";
import { LoginModal } from "@/components/LoginModal";

const NavbarLoggedOut = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[var(--color-bg)]/90 backdrop-blur-xl border-b border-[var(--color-border)]/40"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center">
              <span className="text-lg font-bold text-[var(--color-accent-contrast)]">U</span>
            </div>
            <div className="min-w-0">
              <span
                className="text-xl font-bold text-[var(--color-text)] tracking-tight block"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Evento
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/events"
              className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors font-medium"
            >
              Explore Events
            </Link>
            <Link
              href="/#about"
              className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors font-medium"
            >
              About
            </Link>
            <Link
              href="/#about"
              className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors font-medium"
            >
              How It Works
            </Link>
          </div>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              className="h-9 px-5 rounded-full border border-[var(--color-border)] text-[var(--color-text)] text-sm font-semibold hover:bg-[var(--color-surface-soft)] transition-all cursor-pointer"
              onClick={() => setShowLogin(true)}
            >
              Login
            </button>
            <button
              className="h-9 px-5 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] text-sm font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
              onClick={() => setShowSignup(true)}
            >
              Join
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[var(--color-bg)]/95 backdrop-blur-xl border-t border-[var(--color-border)]/40">
            <div className="px-4 py-6 space-y-4">
              <Link
                href="/events"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Explore Events
              </Link>
              <Link
                href="/#about"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                About
              </Link>
              <Link
                href="/#about"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                How It Works
              </Link>
              <div className="pt-4 space-y-3 border-t border-[var(--color-border)]/40">
                <button
                  className="w-full h-10 rounded-full border border-[var(--color-border)] text-[var(--color-text)] text-sm font-semibold hover:bg-[var(--color-surface-soft)] transition-all cursor-pointer"
                  onClick={() => { setMobileOpen(false); setShowLogin(true); }}
                >
                  Login
                </button>
                <button
                  className="w-full h-10 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] text-sm font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
                  onClick={() => {
                    setMobileOpen(false);
                    setShowSignup(true);
                  }}
                >
                  Join
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {showSignup && typeof document !== "undefined" && createPortal(
        <SignupModal onClose={() => setShowSignup(false)} onSwitchToLogin={() => setShowLogin(true)} />,
        document.body
      )}
      {showLogin && typeof document !== "undefined" && createPortal(
        <LoginModal onClose={() => setShowLogin(false)} onSwitchToSignup={() => setShowSignup(true)} />,
        document.body
      )}
    </nav>
  );
};

export default NavbarLoggedOut;
