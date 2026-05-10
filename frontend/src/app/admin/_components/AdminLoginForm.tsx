// Login form shown when the admin panel has no verified session.
//
// The form itself is dumb: it captures username/password, trims them, and
// hands them off to the parent via `onSubmit`. All of the real work
// (credential check, localStorage persistence, redirect) lives in the
// parent page component — keep it that way so this file stays testable.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { iconRegistry } from "@/design-system/icons/iconRegistry";

type Props = {
  loading: boolean;
  // `null` means "we haven't checked yet" — used to avoid flashing the
  // "API unreachable" warning before the first probe completes.
  apiReachable: boolean | null;
  apiUrl: string;
  onSubmit: (username: string, password: string) => void | Promise<void>;
  onBackHome: () => void;
};

export function AdminLoginForm({
  loading,
  apiReachable,
  apiUrl,
  onSubmit,
  onBackHome,
}: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Trim so accidental whitespace from autofill or copy/paste doesn't
    // cause a false "invalid credentials" error.
    void onSubmit(username.trim(), password.trim());
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20  bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center mx-auto mb-6 shadow-lg">
            <iconRegistry.shield className="w-10 h-10 text-[var(--color-accent-contrast)]" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
            Admin <span className="gradient-text">Portal</span>
          </h1>
          <p className="text-white/60 text-lg">Enter your admin credentials</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-[var(--color-surface)] border border-[var(--color-border)] border border-[var(--color-border)] p-8"
        >
          <div className="space-y-2">
            <Label htmlFor="username" className="text-white text-sm font-medium">
              Username
            </Label>
            <Input
              id="username"
              type="text"
              autoComplete="username"
              placeholder="e.g. prizmo"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30  h-12"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-white text-sm font-medium">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30  h-12"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full h-12 text-base"
          >
            {loading ? (
              <iconRegistry.refresh className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <iconRegistry.login className="w-5 h-5 mr-2" />
            )}
            {loading ? "Logging in..." : "Login as Admin"}
          </Button>
          {/* Only render the "API unreachable" warning once we've actually
              confirmed it's unreachable — `null` (still probing) stays silent. */}
          {apiReachable === false && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              Cannot reach API at {apiUrl}. Make sure the stack is running
              (nginx on 8443).
            </p>
          )}
        </form>

        <p className="text-center text-sm text-white/60 mt-6">
          <Button
            variant="link"
            size="sm"
            onClick={onBackHome}
            className="text-white/60 hover:text-[var(--color-accent)]"
          >
            ← Back to Home
          </Button>
        </p>
      </div>
    </div>
  );
}
