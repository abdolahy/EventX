"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Navbar, Footer } from "@/components/landing";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (!loading && user?.isOrganizer) {
      router.push("/dashboard/org");
      return;
    }
    if (!loading && user && !user.isOrganizer) {
      router.push("/events");
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-[#0A0F1C] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-32 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-[#FFD700] animate-spin" />
          <p className="text-white/60">Loading...</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
