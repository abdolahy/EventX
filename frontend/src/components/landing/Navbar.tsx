"use client";

import { useAuth } from "@/contexts/AuthContext";
import NavbarLoggedOut from "./NavbarLoggedOut";
import NavbarLoggedIn from "./NavbarLoggedIn";

const Navbar = () => {
  const { user, loading } = useAuth();

  // Show logged-in navbar if user exists and is fully loaded
  // Show logged-out navbar otherwise
  if (loading) {
    return <NavbarLoggedOut />;
  }

  return user ? <NavbarLoggedIn /> : <NavbarLoggedOut />;
};

export default Navbar;
