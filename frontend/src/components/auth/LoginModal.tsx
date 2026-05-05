"use client";

// Modal-style login form used by the landing page navbar and various
// "login required" prompts. Supports both the email/password flow and
// the 42 OAuth redirect, locks the page scroll while open, and pushes
// the user into `/onboarding/interests` on their very first login so
// they can't skip the recommendation-profile step.

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { API_URL, authApi, clearTokens, setTokens } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Logo42 } from "@/components/brand/Logo42";

interface LoginModalProps {
  onClose: () => void;
  onSwitchToSignup?: () => void;
}

export function LoginModal({ onClose, onSwitchToSignup }: LoginModalProps) {
  const router = useProgressRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isBanned, setIsBanned] = useState(false);

  // Lock the page behind the modal while it's open — restore on close so
  // we don't leave the body frozen if a parent unmounts the modal.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.login({ email: normalizedEmail, password: password.trim() });

      if (data.user.isBanned) {
        clearTokens();
        setIsBanned(true);
        return;
      }

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();

      if (!data.user.onboardingCompleted) {
        toast.success("Welcome back! Pick your interests to continue.");
        router.push("/onboarding/interests");
      } else if (data.user.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (data.user.isOrganizer) {
        router.push("/dashboard/org");
      } else {
        router.push("/events");
      }
      toast.success("Welcome back!");
      onClose();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Invalid credentials";
      // Check if the error message contains "banned" to show banned screen
      if (errorMessage.toLowerCase().includes("banned")) {
        setIsBanned(true);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // Banned user screen
  if (isBanned) {
    return createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="w-full max-w-lg surface rounded-3xl p-8 relative max-h-[90vh] overflow-y-auto bg-[var(--color-surface)]/95 backdrop-blur-xl text-center">
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors rounded-xl p-1 hover:bg-[var(--color-surface-soft)]"
          >
            <iconRegistry.x className="w-5 h-5" />
          </button>

          {/* Banned Icon */}
          <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6">
            <iconRegistry.ban className="w-10 h-10 text-red-500" />
          </div>

          {/* Banned Message */}
          <h2 className="text-3xl font-bold text-red-500 mb-4">
            Account Banned
          </h2>
          <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            Your account has been banned from using EventX. You can no longer access the platform.
          </p>
          <p className="text-[var(--color-text-muted)] text-sm mb-8">
            If you believe this is a mistake, please contact support.
          </p>

          <button
            onClick={onClose}
            className="w-full h-12 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold text-base hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg surface rounded-3xl p-8 relative max-h-[90vh] overflow-y-auto bg-[var(--color-surface)]/95 backdrop-blur-xl">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors rounded-xl p-1 hover:bg-[var(--color-surface-soft)]"
        >
          <iconRegistry.x className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/15 flex items-center justify-center mx-auto mb-4">
            <iconRegistry.login className="w-8 h-8 text-[var(--color-accent)]" />
          </div>
          <h2
            className="text-3xl font-bold text-[var(--color-text)] mb-2 tracking-tight"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            Welcome to{" "}
            <span className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
              EventX
            </span>
          </h2>
          <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            Log in to continue
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-[var(--color-text)] font-semibold text-sm">Email or Username</Label>
            <Input
              type="text"
              placeholder="you@example.com or username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[var(--color-text)] font-semibold text-sm">Password</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold text-base hover:bg-[var(--color-accent-strong)] transition-all mt-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* Divider */}
        <div className="mt-6 relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[var(--color-border)]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[var(--color-surface)] px-3 text-[var(--color-text-muted)]">Or continue with</span>
          </div>
        </div>

        {/* 42 Login */}
        <button
          type="button"
          className="w-full mt-4 h-12 rounded-full bg-[#00BABC] hover:bg-[#00A4A6] text-white font-bold text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
          onClick={() => {
            window.location.href = `${API_URL}/auth/42`;
          }}
        >
          <Logo42 className="w-5 h-5" />
          Login
        </button>

        {/* Switch to signup */}
        <p className="text-center text-[var(--color-text-muted)] text-sm mt-6">
          New here?{" "}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchToSignup?.();
            }}
            className="text-[var(--color-accent)] hover:text-[var(--color-accent-strong)] hover:underline font-semibold cursor-pointer"
          >
            Join
          </button>
        </p>
      </div>
    </div>,
    document.body
  );
}
