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
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto mb-4">
              <LogIn className="w-7 h-7 text-secondary" />
            </div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-muted-foreground text-sm mt-1">Log in to your Ubook account</p>
          </div>

          <form noValidate onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-xl border border-border shadow-sm">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" variant="default" className="w-full" disabled={loading}>
              {loading ? "Logging in..." : "Log In"}
            </Button>
            {formError && <p className="text-xs text-destructive">{formError}</p>}
          </form>

          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              type="button"
              className="w-auto px-6 mt-6 bg-black text-white hover:bg-black/90"
              onClick={() => {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
                window.location.href = `${apiUrl}/auth/42`;
              }}
            >
              <Logo42 className="w-5 h-5 mr-2" />
              Login with 42 School
            </Button>
          </div>

          <div className="text-center mt-6 space-y-2">
            <p className="text-sm text-muted-foreground">Don&apos;t have an account?</p>
            <div className="flex justify-center gap-3">
              <Button variant="outline" size="sm" onClick={() => router.push("/signup/user")}>
                Sign up as User
              </Button>
              <Button variant="outline" size="sm" onClick={() => router.push("/signup/organization")}>
                Sign up as Org
              </Button>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              Admin account? Use
              {" "}
              <button
                type="button"
                className="underline underline-offset-2 hover:text-foreground"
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
