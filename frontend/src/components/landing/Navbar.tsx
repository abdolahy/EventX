"use client";

import { useAuth } from "@/contexts/AuthContext";
import NavbarLoggedOut from "./NavbarLoggedOut";
import NavbarLoggedIn from "./NavbarLoggedIn";

// While the background auth-revalidation is in flight we still know
// which variant to render thanks to the cached user in AuthContext.
// Only show the skeleton if we genuinely don't know yet (first render,
// token exists but cache miss — very rare).
const Navbar = () => {
  const { user, loading } = useAuth();

  if (loading && user === null) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-6 gap-4" style={{ background: 'rgba(8,9,15,0.97)', borderBottom: '1px solid #1e2235' }}>
        <div className="h-7 w-24 rounded-lg bg-white/10 animate-pulse" />
        <div className="flex-1" />
        <div className="h-8 w-20 rounded-full bg-white/10 animate-pulse" />
        <div className="h-8 w-20 rounded-full bg-white/10 animate-pulse" />
      </div>
    );
  }

  return user ? <NavbarLoggedIn /> : <NavbarLoggedOut />;
};

export default Navbar;
