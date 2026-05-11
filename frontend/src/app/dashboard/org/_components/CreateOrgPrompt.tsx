"use client";

// Shown when an organizer user hasn't yet set up their organization profile.

import { useProgressRouter } from "@/hooks/useProgressRouter";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { showNavProgress } from "@/lib/showNavProgress";
import { Button } from "@/components/ui/button";

export function CreateOrgPrompt() {
  const router = useProgressRouter();
  return (
    <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
      <div className=" bg-[var(--color-surface)] border border-[var(--color-border)] p-12 text-center">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
          <iconRegistry.building className="h-10 w-10 text-[var(--color-accent)]" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4">Create Your Organization</h1>
        <p className="text-white/60 mb-6 max-w-md mx-auto">
          Set up your organization profile to start creating and managing events.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="outline"
            onClick={() => { showNavProgress(); router.push("/"); }}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Back to Home
          </Button>
          <Button
            onClick={() => { showNavProgress(); router.push("/signup/organization"); }}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
          >
            Create Organization
          </Button>
        </div>
      </div>
    </main>
  );
}
