// Barrel file for the public landing-page components.
//
// Only these four are consumed by app/page.tsx; the old `sections/`
// subdirectory (hero / about / event carousel / alt footer) was never
// wired up to the live landing page and has been removed.

export { default as Navbar } from "./Navbar";
export { default as NavbarLoggedOut } from "./NavbarLoggedOut";
export { default as NavbarLoggedIn } from "./NavbarLoggedIn";
export { default as Footer } from "./Footer";
