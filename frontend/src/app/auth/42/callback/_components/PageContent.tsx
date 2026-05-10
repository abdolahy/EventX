"use client";

// OAuth callback landing page for the "Sign in with 42" flow.
//
// The 42 OAuth server redirects here with either a set of tokens in
// the query string (success) or an `error` / `error_description`
// pair. We pull the tokens out, hand them to the API client, and
// bounce the user into the dashboard. Wrapped in <Suspense> because
// `useSearchParams` requires it in the Next.js app router.

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { authApi, setTokens, clearTokens } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";
import { logError } from "@/lib/logger";

export function PageContent() {
  return (
    <Suspense fallback={null}>
      <OAuth42CallbackInner />
    </Suspense>
  );
}

function OAuth42CallbackInner() {
  const router = useProgressRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const authenticate = async () => {
      try {
        const accessToken = searchParams.get("accessToken");
        const refreshToken = searchParams.get("refreshToken");
        const errorMsg = searchParams.get("error");

        if (errorMsg) {
          setError(decodeURIComponent(errorMsg));
          clearTokens();
          return;
        }

        if (!accessToken || !refreshToken) {
          logError("Missing tokens");
          setError("Authentication failed. Please try again.");
          clearTokens();
          return;
        }

        // Store tokens and refresh user state
        setTokens(accessToken, refreshToken);
        await refreshUser();

        // Pull a fresh user snapshot and route like the normal login flow.
        const me = await authApi.me();

        if (!me.onboardingCompleted) {
          router.replace("/onboarding/interests");
          return;
        }

        if (me.role === "SUPER_ADMIN") {
          router.replace("/admin");
          return;
        }

        if (me.isOrganizer) {
          router.replace("/dashboard/org");
          return;
        }

        router.replace("/events");
      } catch (err) {
        logError("OAuth callback error:", err);
        setError("An unexpected error occurred. Please try again.");
        clearTokens();
      }
    };

    authenticate();
  }, [searchParams, router, refreshUser]);

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className=" bg-[var(--color-surface)] border border-[var(--color-border)] p-8 md:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
              <iconRegistry.alertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">Authentication Failed</h1>
            <p className="text-white/60 mb-6">{error}</p>
            <Button
              onClick={() => router.push("/")}
              className="w-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full py-6 text-lg"
            >
              Back to Home
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className=" bg-[var(--color-surface)] border border-[var(--color-border)] p-8 md:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-4">
            <iconRegistry.loader className="w-8 h-8 text-[var(--color-accent)] animate-spin" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Authenticating...</h1>
          <p className="text-[var(--color-text-muted)]">Please wait while we complete your login.</p>
        </div>
      </motion.div>
    </div>
  );
}
