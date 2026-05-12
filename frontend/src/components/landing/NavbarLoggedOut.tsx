"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import dynamic from "next/dynamic";

const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });
const LoginModal  = dynamic(() => import("@/components/auth/LoginModal").then((m) => m.LoginModal),  { ssr: false });

const links = [
  { href: "/events",        label: "Explore" },
  { href: "/organizations", label: "Organizers" },
];

const NavbarLoggedOut = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showLogin,  setShowLogin]  = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(8,9,15,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(6px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(30,34,53,0.8)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="flex items-center justify-between h-[72px]">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-1">
            <span className="text-xl font-bold tracking-tight text-white">Event<span style={{color:"#1a8cff"}}>X</span></span>
            <span className="text-[9px] font-semibold self-end mb-0.5 tracking-widest" style={{ color: '#1a8cff' }}>.ma</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {links.map(l => (
              <Link
                key={l.href}
                href={l.href}
                prefetch
                className="text-[11px] font-semibold uppercase tracking-widest transition-colors"
                style={{ color: '#8a8fa8' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => (e.currentTarget.style.color = '#8a8fa8')}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => typeof window !== "undefined" && window.dispatchEvent(new CustomEvent("globalchat:toggle"))}
              className="p-2 text-[var(--color-text-muted)] hover:text-white transition-colors"
              aria-label="Global chat"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>
            <button
              onClick={() => setShowLogin(true)}
              className="h-9 px-5 text-[10px] font-semibold uppercase tracking-widest transition-all cursor-pointer"
              style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, color: '#8a8fa8', background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#1a8cff'; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.15)'; (e.currentTarget as HTMLButtonElement).style.color = '#8a8fa8'; }}
            >
              Login
            </button>
            <button
              onClick={() => setShowSignup(true)}
              className="h-9 px-5 text-[10px] font-bold uppercase tracking-widest text-white transition-all cursor-pointer hover:brightness-110"
              style={{ background: '#1a8cff', borderRadius: 2 }}
            >
              Sign Up
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 transition-colors"
            style={{ color: '#8a8fa8' }}
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <iconRegistry.x className="h-5 w-5" /> : <iconRegistry.menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="md:hidden absolute top-full left-0 right-0"
            style={{ background: 'rgba(8,9,15,0.99)', borderBottom: '1px solid var(--color-border)' }}
          >
            <div className="px-6 py-6 space-y-5">
              {links.map(l => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block text-[11px] font-semibold uppercase tracking-widest"
                  style={{ color: '#8a8fa8' }}
                  onClick={() => setMobileOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              <div className="flex flex-col gap-3 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                <button
                  className="w-full h-10 text-[10px] font-semibold uppercase tracking-widest transition-all cursor-pointer"
                  style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, color: '#8a8fa8', background: 'transparent' }}
                  onClick={() => { setMobileOpen(false); setShowLogin(true); }}
                >
                  Login
                </button>
                <button
                  className="w-full h-10 text-[10px] font-bold uppercase tracking-widest text-white cursor-pointer"
                  style={{ background: '#1a8cff', borderRadius: 2 }}
                  onClick={() => { setMobileOpen(false); setShowSignup(true); }}
                >
                  Sign Up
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
