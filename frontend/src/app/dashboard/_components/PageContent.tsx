"use client";

// Generic "/dashboard" router.
//
// This page has no UI of its own — it inspects the signed-in user's
// role and forwards them to the correct home: organization owners go
// to /dashboard/org, regular users to /dashboard/bookings. If the
// auth check is still loading we show a spinner instead of flashing
// the wrong route.

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { showNavProgress } from "@/lib/showNavProgress";
import { useEffect } from "react";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";

export function PageContent() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      showNavProgress();
      router.push("/");
      return;
    }
    // SUPER_ADMINs go to /events (not org dashboard, they manage via inline affordances)
    if (!loading && user?.role === "SUPER_ADMIN") {
      showNavProgress();
      router.push("/events");
      return;
    }
    if (!loading && user?.isOrganizer) {
      showNavProgress();
      router.push("/dashboard/org");
      return;
    }
    if (!loading && user && !user.isOrganizer) {
      showNavProgress();
      router.push("/events");
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-32 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <iconRegistry.loader className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
          <p className="text-white/60">Loading...</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
