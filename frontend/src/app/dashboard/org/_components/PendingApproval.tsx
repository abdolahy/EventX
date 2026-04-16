"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/landing";
import { Clock } from "lucide-react";

type Props = {
  orgName?: string | null;
  userName?: string;
};

export function PendingApproval({ orgName, userName }: Props) {
  const router = useRouter();
  const isNewSignup = !orgName;

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        <div className="rounded-3xl glass-card p-12 text-center">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
            <Clock className="h-10 w-10 text-[var(--color-accent)]" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">
            {isNewSignup ? "Organization Registration Successful" : "Awaiting Approval"}
          </h1>
          <p className="text-white/60 mb-6 max-w-md mx-auto">
            {isNewSignup ? (
              <>
                Your organization{" "}
                <strong className="text-white">{userName || "your account"}</strong>{" "}
                has been created and is pending admin approval. Once approved,
                you&apos;ll be able to create and manage events.
              </>
            ) : (
              <>
                Your organization{" "}
                <strong className="text-white">{orgName}</strong> is
                pending admin approval. Once approved, you&apos;ll be able to
                create and manage events.
              </>
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" onClick={() => router.push("/")} className="border-white/20 text-white hover:bg-white/10">
              Back to Home
            </Button>
            <Button onClick={() => window.location.reload()} className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold">
              Check Status
            </Button>
          </div>
          <p className="text-sm text-white/40 mt-8">
            {isNewSignup
              ? "Please wait while an admin reviews your application. This usually takes 1-2 business days."
              : "This usually takes 1-2 business days. Contact support if you need assistance."}
          </p>
        </div>
      </main>
    </div>
  );
}
