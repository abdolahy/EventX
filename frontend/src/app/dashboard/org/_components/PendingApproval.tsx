"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/landing";
import { Building2 } from "lucide-react";

type Props = {
  orgName?: string | null;
  userName?: string;
};

export function PendingApproval({ orgName, userName }: Props) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        <div className="rounded-3xl glass-card p-12 text-center">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
            <Building2 className="h-10 w-10 text-[var(--color-accent)]" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">
            Organization Setup Required
          </h1>
          <p className="text-white/60 mb-6 max-w-md mx-auto">
            Please complete your organization profile to start creating and managing events.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" onClick={() => router.push("/")} className="border-white/20 text-white hover:bg-white/10">
              Back to Home
            </Button>
            <Button onClick={() => router.push("/signup/organization")} className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold">
              Complete Setup
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
