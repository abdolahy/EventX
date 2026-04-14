"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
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
        scrolled ? "bg-[#0A0F1C]/90 backdrop-blur-lg border-b border-white/10" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center">
              <Zap className="h-5 w-5 text-[#0A0F1C]" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Eventix</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/events"
              className="text-sm text-white/70 hover:text-white transition-colors font-medium"
            >
              Explore Events
            </Link>
            <Link
              href="/#about"
              className="text-sm text-white/70 hover:text-white transition-colors font-medium"
            >
              About
            </Link>
            <Link
              href="/#about"
              className="text-sm text-white/70 hover:text-white transition-colors font-medium"
            >
              How It Works
            </Link>
          </div>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Button
              size="sm"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 rounded-full px-6"
              onClick={() => setShowLogin(true)}
            >
              Login
            </Button>
            <Button
              size="sm"
              className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-6"
              onClick={() => setShowSignup(true)}
            >
              Join
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-white/70 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[#0A0F1C]/95 backdrop-blur-lg border-t border-white/10">
            <div className="px-4 py-6 space-y-4">
              <Link
                href="/events"
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Explore Events
              </Link>
              <Link
                href="/#about"
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                About
              </Link>
              <Link
                href="/#about"
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                How It Works
              </Link>
              <div className="pt-4 space-y-3 border-t border-white/10">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full border-white/20 text-white hover:bg-white/10 rounded-full"
                  onClick={() => { setMobileOpen(false); setShowLogin(true); }}
                >
                  Login
                </Button>
                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
                  onClick={() => {
                    setMobileOpen(false);
                    setShowSignup(true);
                  }}
                >
                  Join
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} onSwitchToLogin={() => setShowLogin(true)} />}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSwitchToSignup={() => setShowSignup(true)} />}
    </nav>
  );
};

export default NavbarLoggedOut;
