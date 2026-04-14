"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { authApi, clearTokens, setTokens } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Logo42 } from "@/components/Logo42";

interface LoginModalProps {
  onClose: () => void;
  onSwitchToSignup?: () => void;
}

export function LoginModal({ onClose, onSwitchToSignup }: LoginModalProps) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.login({ email: normalizedEmail, password: password.trim() });

      if (data.user.isBanned) {
        clearTokens();
        toast.error("Your account is banned");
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
      toast.error(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg glass-card rounded-3xl border border-white/10 p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-[#FFD700]" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Welcome to <span className="gradient-text">Eventix</span>
          </h2>
          <p className="text-white/60">Log in to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label className="text-white/80">Email</Label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-11"
              required
            />
          </div>
          <div className="space-y-1">
            <Label className="text-white/80">Password</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-11"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-base mt-2"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log In"}
          </Button>
        </form>

        <div className="mt-6 relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0A0F1C] px-2 text-white/50">Or continue with</span>
          </div>
        </div>

        <Button
          type="button"
          className="w-full mt-4 bg-gradient-to-r from-[#00BABC] to-[#00A4A6] hover:opacity-90 text-white font-bold rounded-full py-6 text-base border-2 border-white/20"
          onClick={() => {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
            window.location.href = `${apiUrl}/auth/42`;
          }}
        >
          <Logo42 className="w-5 h-5 mr-2" />
          Login with 42 School
        </Button>

        <p className="text-center text-white/40 text-sm mt-6">
          New here?{" "}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchToSignup?.();
            }}
            className="text-[#FFD700] hover:underline"
          >
            Join
          </button>
        </p>
      </div>
    </div>
  );
}
