"use client";

// Dedicated login route. This is functionally similar to `LoginModal`
// but lives at its own URL so deep links from emails / the 42 OAuth
// callback / the banned-user screen can bring users straight to a
// full-page login view. A signed-in user who lands here gets redirected
// back to the dashboard.

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_URL, authApi, clearTokens, setTokens } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Navbar } from "@/components/landing";
import { BannedScreen } from "@/components/BannedScreen";
import { Logo42 } from "@/components/Logo42";
import { SignupModal } from "@/components/SignupModal";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { user, refreshUser, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [bannedUserName, setBannedUserName] = useState<string | null>(null);
  const [showSignup, setShowSignup] = useState(false);

  // Redirect authenticated users outside of active login submission.
  useEffect(() => {
    if (!user || bannedUserName || loading) {
      return;
    }

    if (!user.onboardingCompleted) {
      router.replace("/onboarding/interests");
      return;
    }

    const target =
      user.role === "SUPER_ADMIN"
        ? "/admin"
        : user.isOrganizer
          ? "/dashboard/org"
          : "/events";

    router.replace(target);
  }, [bannedUserName, loading, router, user]);

  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setFormError(null);
    try {
      const data = await authApi.login({
        email: loginEmail.trim(),
        password: loginPassword.trim(),
      });

      if (data.user.isBanned) {
        clearTokens();
        setBannedUserName(data.user.firstName || data.user.username || "User");
        toast.error("Your account is banned");
        return;
      }

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();

      if (!data.user.onboardingCompleted) {
        toast.success("Welcome back! Pick your interests to continue.");
        router.push("/onboarding/interests");
        return;
      }

      if (data.user.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (data.user.isOrganizer) {
        router.push("/dashboard/org");
      } else {
        router.push("/events");
      }
      toast.success("Welcome back!");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Invalid credentials";
      setFormError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password.trim()) {
      const error = "Please fill in all fields";
      setFormError(error);
      toast.error(error);
      return;
    }

    await handleLogin(normalizedEmail, password);
  };

  if (bannedUserName) {
    return (
      <BannedScreen
        userName={bannedUserName}
        onSignOut={() => {
          signOut();
          setBannedUserName(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Background accents */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[15%] left-[10%] h-[400px] w-[400px] rounded-full bg-[var(--color-accent)]/5 blur-[140px]" />
        <div className="absolute bottom-[20%] right-[12%] h-[350px] w-[350px] rounded-full bg-[var(--color-accent-strong)]/4 blur-[120px]" />
      </div>

      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16 px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <form
            noValidate
            onSubmit={handleSubmit}
            className="w-full surface rounded-3xl p-8 bg-[var(--color-surface)]/90 backdrop-blur-xl"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/15 flex items-center justify-center mx-auto mb-4">
                <LogIn className="w-8 h-8 text-[var(--color-accent)]" />
              </div>
              <h2
                className="text-3xl font-bold text-[var(--color-text)] mb-2 tracking-tight"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Welcome to{" "}
                <span className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
                  Ubook
                </span>
              </h2>
              <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                Log in to continue
              </p>
            </div>

            {/* Fields */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[var(--color-text)] font-semibold text-sm">Email or Username</Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={255}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-[var(--color-text)] font-semibold text-sm">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold text-base hover:bg-[var(--color-accent-strong)] transition-all mt-6 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
            {formError && <p className="text-xs text-[var(--color-danger)] mt-2 text-center">{formError}</p>}
          </form>

          {/* Divider */}
          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[var(--color-border)]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[var(--color-bg)] px-3 text-[var(--color-text-muted)]">Or continue with</span>
            </div>
          </div>

          {/* 42 Login */}
          <div className="flex justify-center">
            <button
              type="button"
              className="w-full mt-6 h-12 rounded-full bg-[#00BABC] hover:bg-[#00A4A6] text-white font-bold text-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              onClick={() => {
                window.location.href = `${API_URL}/auth/42`;
              }}
            >
              <Logo42 className="w-5 h-5" />
              Login with 42 School
            </button>
          </div>

          {/* Links */}
          <div className="text-center mt-6">
            <p className="text-sm text-[var(--color-text-muted)]">
              New here?{" "}
              <button
                type="button"
                onClick={() => setShowSignup(true)}
                className="text-[var(--color-accent)] font-semibold hover:underline cursor-pointer"
              >
                Join
              </button>
            </p>
          </div>

          <div className="text-center mt-8 space-y-4">
            <p className="text-xs text-[var(--color-text-muted)]/60">
              Admin account? Use{" "}
              <button
                type="button"
                className="underline underline-offset-2 hover:text-[var(--color-accent)] text-[var(--color-text-muted)] cursor-pointer"
                onClick={() => router.push("/admin")}
              >
                Admin Login
              </button>
              .
            </p>
          </div>
        </motion.div>
      </div>
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
