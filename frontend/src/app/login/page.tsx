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
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [bannedUserName, setBannedUserName] = useState<string | null>(null);

  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setFormError(null);
    try {
      const data = await authApi.login({
        email: loginEmail.trim(),
        password: loginPassword,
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

      if (data.user.isOrganizer) {
        router.push("/dashboard/org");
      } else {
        router.push("/dashboard");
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
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-4">
              <LogIn className="w-7 h-7 text-[#FFD700]" />
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome back</h1>
            <p className="text-white/60 text-sm mt-1">Log in to your Eventix account</p>
          </div>

          <form noValidate onSubmit={handleSubmit} className="space-y-4 bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-white/10">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/80">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-white/30" />
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full" disabled={loading}>
              {loading ? "Logging in..." : "Log In"}
            </Button>
            {formError && <p className="text-xs text-red-400">{formError}</p>}
          </form>

          <div className="text-center mt-6 space-y-2">
            <p className="text-sm text-white/60">Don&apos;t have an account?</p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" size="sm" onClick={() => router.push("/signup/user")} className="border-white/20 text-white hover:bg-white/10 hover:text-white">
                Sign up as User
              </Button>
              <Button variant="outline" size="sm" onClick={() => router.push("/signup/organization")} className="border-white/20 text-white hover:bg-white/10 hover:text-white">
                Sign up as Org
              </Button>
            </div>
            <p className="text-xs text-white/50 pt-1">
              Admin account? Use
              {" "}
              <button
                type="button"
                className="underline underline-offset-2 hover:text-[#FFD700] text-white/70"
                onClick={() => router.push("/admin")}
              >
                Admin Login
              </button>
              .
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
