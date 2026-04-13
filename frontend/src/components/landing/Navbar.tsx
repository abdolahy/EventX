"use client";

import { useAuth } from "@/contexts/AuthContext";
import NavbarLoggedOut from "./NavbarLoggedOut";
import NavbarLoggedIn from "./NavbarLoggedIn";

const Navbar = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <NavbarLoggedOut />;
  }

  return user ? <NavbarLoggedIn /> : <NavbarLoggedOut />;
};

export default Navbar;
