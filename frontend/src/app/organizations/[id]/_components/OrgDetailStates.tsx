"use client";

// Full-page loading and "not found" states for the org detail route.
// Both include the shared background + navbar so the layout doesn't
// jump when the real content arrives.

import { useRouter } from "next/navigation";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { showNavProgress } from "@/lib/showNavProgress";
import { Navbar } from "@/components/landing";
import { Button } from "@/components/ui/button";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 blur-[120px]" />
      <Navbar />
      <div className="relative z-10 pt-24 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function OrgDetailLoading() {
  return (
    <Shell>
      <iconRegistry.loader className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
    </Shell>
  );
}

export function OrgDetailNotFound() {
  const router = useRouter();
  return (
    <Shell>
      <div className="text-center">
        <p className="text-[#8a8fa8]">Organization not found</p>
        <Button
          onClick={() => { showNavProgress(); router.push("/organizations"); }}
          style={{ background: '#1a8cff', borderRadius: 2 }}
          className="mt-4 text-white font-bold"
        >
          Back to Organizations
        </Button>
      </div>
    </Shell>
  );
}
