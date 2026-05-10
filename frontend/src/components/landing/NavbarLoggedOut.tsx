"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import dynamic from "next/dynamic";

const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });
const LoginModal  = dynamic(() => import("@/components/auth/LoginModal").then((m) => m.LoginModal),  { ssr: false });

const NavbarLoggedOut = () => {
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [scrolled,   setScrolled]     = useState(false);
  const [showSignup, setShowSignup]   = useState(false);
  const [showLogin,  setShowLogin]    = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--color-border)]/30 bg-[var(--color-bg)]/85 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="flex items-center justify-between h-[72px]">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-1">
            <span
              className="text-xl font-bold tracking-tight"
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
            <span className="text-[9px] font-semibold text-[var(--color-accent)]/55 self-end mb-0.5 tracking-widest">.ma</span>
          </Link>

          {/* Desktop centre nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/events"
              prefetch
              className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
            >
              Explore
            </Link>
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => setShowLogin(true)}
              className="h-8 px-5 text-[10px] font-semibold uppercase tracking-widest rounded-sm border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)] transition-all cursor-pointer"
            >
              Login
            </button>
            <button
              onClick={() => setShowSignup(true)}
              className="h-8 px-5 text-[10px] font-bold uppercase tracking-widest rounded-sm cursor-pointer transition-all hover:brightness-110 hover:shadow-[0_0_16px_rgba(201,153,58,0.35)]"
              style={{ background: "linear-gradient(135deg,#c9993a,#e07840)", color: "var(--color-accent-contrast)" }}
            >
              Join Free
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen
              ? <iconRegistry.x className="h-5 w-5" />
              : <iconRegistry.menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[var(--color-bg)]/96 backdrop-blur-xl border-t border-b border-[var(--color-border)]/30">
            <div className="px-6 py-6 space-y-5">
              <Link
                href="/events"
                prefetch
                className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Explore Events
              </Link>
              <div className="flex flex-col gap-3 pt-4 border-t border-[var(--color-border)]/30">
                <button
                  className="w-full h-10 text-[10px] font-semibold uppercase tracking-widest rounded-sm border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)] transition-all cursor-pointer"
                  onClick={() => { setMobileOpen(false); setShowLogin(true); }}
                >
                  Login
                </button>
                <button
                  className="w-full h-10 text-[10px] font-bold uppercase tracking-widest rounded-sm cursor-pointer transition-all hover:brightness-110"
                  style={{ background: "linear-gradient(135deg,#c9993a,#e07840)", color: "var(--color-accent-contrast)" }}
                  onClick={() => { setMobileOpen(false); setShowSignup(true); }}
                >
                  Join Free
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showSignup && typeof document !== "undefined" && createPortal(
        <SignupModal onClose={() => setShowSignup(false)} onSwitchToLogin={() => { setShowSignup(false); setShowLogin(true); }} />,
        document.body
      )}
      {showLogin && typeof document !== "undefined" && createPortal(
        <LoginModal onClose={() => setShowLogin(false)} onSwitchToSignup={() => { setShowLogin(false); setShowSignup(true); }} />,
        document.body
      )}
    </nav>
  );
};

export default NavbarLoggedOut;
