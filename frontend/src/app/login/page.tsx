"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi, clearTokens, setTokens } from "@/lib/api";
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

  // Redirect if already logged in
  if (user && !bannedUserName) {
    const target =
      user.role === "SUPER_ADMIN"
        ? "/admin"
        : user.isOrganizer
          ? "/dashboard/org"
          : "/events";
    router.push(target);
    return null;
  }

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

    if (!isValidEmail(normalizedEmail)) {
      const error = "Please enter a valid email address. Admins should use /admin.";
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
    <div className="min-h-screen bg-[#0A0F1C]">
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <form noValidate onSubmit={handleSubmit} className="w-full glass-card rounded-3xl border border-white/10 p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-4">
                <LogIn className="w-8 h-8 text-[#FFD700]" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
                Welcome to <span className="gradient-text">Eventix</span>
              </h2>
              <p className="text-white/60">Log in to continue</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-white/80">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-11" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="password" className="text-white/80">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-11" />
              </div>
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-base mt-6" disabled={loading}>
              {loading ? "Logging in..." : "Log In"}
            </Button>
            {formError && <p className="text-xs text-red-400 mt-2 text-center">{formError}</p>}
          </form>

          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#0A0F1C] px-2 text-white/50">Or continue with</span>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              type="button"
              className="w-full px-6 mt-6 bg-gradient-to-r from-[#00BABC] to-[#00A4A6] hover:opacity-90 text-white font-bold rounded-full py-6 text-lg border-2 border-white/20"
              onClick={() => {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
                window.location.href = `${apiUrl}/auth/42`;
              }}
            >
              <Logo42 className="w-5 h-5 mr-2" />
              Login with 42 School
            </Button>
          </div>

          <div className="text-center mt-6">
            <p className="text-sm text-white/60">
              New here?{" "}
              <button
                type="button"
                onClick={() => setShowSignup(true)}
                className="text-[#FFD700] font-medium hover:underline cursor-pointer"
              >
                Join
              </button>
            </p>
          </div>

          <div className="text-center mt-8 space-y-4">
            <p className="text-xs text-white/40">
              Admin account? Use
              {" "}
              <button
                type="button"
                className="underline underline-offset-2 hover:text-[#FFD700] text-white/60"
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
