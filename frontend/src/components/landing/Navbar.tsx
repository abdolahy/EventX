"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Zap, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

const navLinks = [
  { name: "About", href: "#about" },
  { name: "Events", href: "/events" },
  { name: "Join", href: "#register" },
];

const Navbar = () => {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // The "Get Tickets" CTA scrolls to #register on the landing page only.
  // Hide it everywhere else so it can't dead-link.
  const showGetTickets = !user && pathname === "/";

  // Hide the dashboard CTA when the user is already on their destination,
  // so regular users on /events don't see a redundant "Browse Events" button.
  const showDashboardCta = !!user && pathname !== dashboardHref;

  const dashboardHref =
    user?.role === "SUPER_ADMIN"
      ? "/admin"
      : user?.isOrganizer
        ? "/dashboard/org"
        : "/dashboard/bookings";
  const dashboardLabel =
    user?.role === "SUPER_ADMIN"
      ? "Admin Panel"
      : user?.isOrganizer
        ? "My Dashboard"
        : "My Bookings";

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
          <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center">
              <Zap className="h-5 w-5 text-[#0A0F1C]" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Eventix</span>
          </Link>

          {!user ? (
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-sm text-white/70 hover:text-white transition-colors font-medium"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-8">
              <Link
                href="/events"
                className="text-sm text-white/70 hover:text-white transition-colors font-medium"
              >
                Events
              </Link>
              <Link
                href="/organizations"
                className="text-sm text-white/70 hover:text-white transition-colors font-medium"
              >
                Organizations
              </Link>
            </div>
          )}

          <div className="hidden md:flex items-center gap-4">
            {(showDashboardCta || showGetTickets) && (
              <Button
                size="sm"
                className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-6"
                asChild
              >
                <Link href={user ? dashboardHref : "#register"}>
                  {user ? dashboardLabel : "Get Tickets"}
                </Link>
              </Button>
            )}
            {user && (
              <Button
                size="sm"
                variant="outline"
                onClick={signOut}
                className="border-white/20 text-white hover:bg-white/10 rounded-full px-4"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>

          <button
            className="md:hidden p-2 text-white/70 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[#0A0F1C]/95 backdrop-blur-lg border-t border-white/10">
            <div className="px-4 py-6 space-y-4">
              {!user && navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {user && (
                <>
                  <Link
                    href="/events"
                    className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Events
                  </Link>
                  <Link
                    href="/organizations"
                    className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Organizations
                  </Link>
                </>
              )}
              {(showDashboardCta || showGetTickets) && (
                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
                  asChild={!!user}
                  onClick={() => {
                    setMobileOpen(false);
                    if (!user) {
                      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                >
                  {user ? (
                    <Link href={dashboardHref}>{dashboardLabel}</Link>
                  ) : (
                    <span>Get Tickets</span>
                  )}
                </Button>
              )}
              {user && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="w-full border-white/20 text-white hover:bg-white/10 rounded-full"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
