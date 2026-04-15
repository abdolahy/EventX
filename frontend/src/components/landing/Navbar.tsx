"use client";

// Switcher component — picks the logged-in or logged-out navbar based
// on auth state. While the initial `authApi.me()` check is still in
// flight we render a transparent placeholder of the same height so
// the page doesn't jump when the real navbar takes over.

import { useAuth } from "@/contexts/AuthContext";
import NavbarLoggedOut from "./NavbarLoggedOut";
import NavbarLoggedIn from "./NavbarLoggedIn";

const Navbar = () => {
  const { user, loading } = useAuth();

  if (loading) {
    // Height-matched spacer prevents layout shift once auth resolves.
    return <div className="h-16" />;
  }

  return user ? <NavbarLoggedIn /> : <NavbarLoggedOut />;
};

export default Navbar;
