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
      <div
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        className="p-12 text-center"
      >
        <div
          style={{ background: 'var(--color-surface-soft)', borderRadius: 2 }}
          className="h-20 w-20 flex items-center justify-center mx-auto mb-6"
        >
          <iconRegistry.building className="h-10 w-10 text-[var(--color-accent)]" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4">Create Your Organization</h1>
        <p className="text-[#8a8fa8] mb-6 max-w-md mx-auto">
          Set up your organization profile to start creating and managing events.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => { showNavProgress(); router.push("/"); }}
            style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
          >
            Back to Home
          </Button>
          <Button
            onClick={() => { showNavProgress(); router.push("/signup/organization"); }}
            style={{ background: '#1a8cff', borderRadius: 2 }}
            className="font-bold text-white"
          >
            Create Organization
          </Button>
        </div>
      </div>
    </main>
  );
}
