"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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
      if (errorMessage.toLowerCase().includes("banned")) {
        setIsBanned(true);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  if (isBanned) {
    return createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        style={{ background: 'rgba(8,9,15,0.85)', backdropFilter: 'blur(4px)' }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="w-full max-w-md p-8 relative" style={{ background: '#111420', border: '1px solid #1e2235', borderRadius: 2 }}>
          <button type="button" onClick={onClose} className="absolute top-4 right-4 transition-colors" style={{ color: '#8a8fa8' }}>
            <iconRegistry.x className="w-5 h-5" />
          </button>
          <div className="text-center">
            <iconRegistry.ban className="w-14 h-14 mx-auto mb-4" style={{ color: '#f87171' }} />
            <h2 className="text-2xl font-bold text-white mb-2">Account Banned</h2>
            <p className="text-sm" style={{ color: '#8a8fa8' }}>Your account has been suspended. Please contact support for assistance.</p>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(8,9,15,0.85)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md p-8 relative" style={{ background: '#111420', border: '1px solid #1e2235', borderRadius: 2 }}>
        <button type="button" onClick={onClose} className="absolute top-4 right-4 transition-colors hover:text-white" style={{ color: '#8a8fa8' }}>
          <iconRegistry.x className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-3" style={{ color: '#1a8cff' }}>WELCOME BACK</p>
          <h2 className="text-3xl font-bold text-white">Sign in to EventX</h2>
          <p className="text-sm mt-1" style={{ color: '#8a8fa8' }}>Access your bookings and upcoming events.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: '#8a8fa8' }}>
              Email or Username
            </label>
            <input
              type="text"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-11 px-4 text-sm text-white outline-none transition-all"
              style={{
                background: '#0d0f1a',
                border: '1px solid #1e2235',
                borderRadius: 2,
              }}
              onFocus={e => (e.currentTarget.style.borderColor = '#1a8cff')}
              onBlur={e => (e.currentTarget.style.borderColor = '#1e2235')}
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: '#8a8fa8' }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full h-11 px-4 text-sm text-white outline-none transition-all"
              style={{
                background: '#0d0f1a',
                border: '1px solid #1e2235',
                borderRadius: 2,
              }}
              onFocus={e => (e.currentTarget.style.borderColor = '#1a8cff')}
              onBlur={e => (e.currentTarget.style.borderColor = '#1e2235')}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 flex items-center justify-center text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:brightness-110 disabled:opacity-50"
            style={{ background: '#1a8cff', borderRadius: 2 }}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <div className="flex-1 h-px" style={{ background: '#1e2235' }} />
          <span className="text-[11px] uppercase tracking-widest" style={{ color: '#8a8fa8' }}>or</span>
          <div className="flex-1 h-px" style={{ background: '#1e2235' }} />
        </div>

        <button
          type="button"
          className="w-full h-11 flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:brightness-110"
          style={{ background: '#00BABC', borderRadius: 2 }}
          onClick={() => { window.location.href = `${API_URL}/auth/42`; }}
        >
          <Logo42 className="w-5 h-5" />
          Login with 42
        </button>

        <p className="mt-6 text-center text-sm" style={{ color: '#8a8fa8' }}>
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={() => { onClose(); onSwitchToSignup?.(); }}
            className="font-semibold hover:underline"
            style={{ color: '#1a8cff' }}
          >
            Sign up
          </button>
        </p>
      </div>
    </div>,
    document.body
  );
}
