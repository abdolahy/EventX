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
import { showNavProgress } from "@/lib/showNavProgress";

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

      showNavProgress();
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
        <div className="w-full max-w-md bg-gray-800 rounded-lg p-8 relative">
            <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <iconRegistry.x className="w-6 h-6" />
            </button>
            <div className="text-center">
              <iconRegistry.ban className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Account Banned</h2>
              <p className="text-gray-400">Your account has been suspended. Please contact support for assistance.</p>
            </div>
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
      <div className="w-full max-w-md bg-gray-800 rounded-lg p-8 relative">
          <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
            <iconRegistry.x className="w-6 h-6" />
          </button>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">Welcome Back</h2>
            <p className="text-gray-400">Login to access your account.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label className="text-gray-300">Email or Username</Label>
              <Input
                type="text"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-2 bg-gray-700 border-gray-600 text-white rounded-md"
                required
              />
            </div>
            <div>
              <Label className="text-gray-300">Password</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-2 bg-gray-700 border-gray-600 text-white rounded-md"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-md bg-purple-600 text-white font-bold hover:bg-purple-700 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>
          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-600" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-gray-800 px-2 text-gray-400">Or continue with</span>
            </div>
          </div>

          <button
            type="button"
            className="w-full mt-6 py-3 rounded-md bg-[#00BABC] hover:bg-[#00A4A6] text-white font-bold flex items-center justify-center gap-2"
            onClick={() => {
              window.location.href = `${API_URL}/auth/42`;
            }}
          >
            <Logo42 className="w-5 h-5" />
            Login with 42
          </button>

          <div className="mt-6 text-center text-sm text-gray-400">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToSignup?.();
              }}
              className="text-purple-400 hover:underline font-semibold"
            >
              Sign up
            </button>
          </div>
        </div>
    </div>,
    document.body
  );
}
