"use client";

import { useAuth } from "@/contexts/AuthContext";
import NavbarLoggedOut from "./NavbarLoggedOut";
import NavbarLoggedIn from "./NavbarLoggedIn";

const Navbar = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="h-16" />;
  }

  return user ? <NavbarLoggedIn /> : <NavbarLoggedOut />;
};

export default Navbar;
