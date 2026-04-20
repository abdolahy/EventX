"use client";

// Full-page signup form for organization accounts. Collects the extra
// name/description fields the admin panel needs to review the request.
// On submit the new org lands in PENDING state — the user is signed in
// immediately, but the "publish events" flows stay gated until an
// admin approves the organization from the admin dashboard.

import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { API_URL, authApi, setTokens } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Navbar } from "@/components/landing";
import { Users } from "lucide-react";
import { Logo42 } from "@/components/Logo42";
import Link from "next/link";

export default function SignupOrganizationPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [orgName, setOrgName] = useState("");
  const [description, setDescription] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Redirect if already logged in
  if (user) {
    router.push("/dashboard/org");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      toast.error("You must accept the Terms & Conditions and Privacy Policy");
      return;
    }
    if (!orgName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (username.trim().length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    if (password.trim().length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.register({
        email: email.trim(),
        password: password.trim(),
        firstName: orgName.trim(),
        lastName: "(Organization)",
        username: username.trim(),
        isOrganizer: true,
        organizationName: orgName.trim(),
        organizationDescription: description.trim() || undefined,
      });

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      
      toast.success("Organization created successfully!");
      router.push("/onboarding/interests");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Background accents */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[18%] right-[8%] h-[400px] w-[400px] rounded-full bg-[var(--color-accent-strong)]/5 blur-[140px]" />
        <div className="absolute bottom-[12%] left-[12%] h-[350px] w-[350px] rounded-full bg-[var(--color-accent)]/4 blur-[120px]" />
      </div>

      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16 px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl surface p-8 md:p-10 bg-[var(--color-surface)]/90 backdrop-blur-xl"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-[var(--color-accent-strong)]/15 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-[var(--color-accent-strong)]" />
              </div>
              <h1
                className="text-3xl font-bold text-[var(--color-text)]"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Sign up as Organization
              </h1>
              <p className="text-[var(--color-text-muted)] text-sm mt-2" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                Create and manage events on Evento
              </p>
            </div>

            {/* Fields */}
            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="orgName" className="text-[var(--color-text)] font-semibold text-sm">Organization Name *</Label>
                <Input
                  id="orgName"
                  placeholder="Chess Club"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  maxLength={100}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-[var(--color-text)] font-semibold text-sm">Username *</Label>
                <Input
                  id="username"
                  placeholder="chess_club"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={30}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-[var(--color-text)] font-semibold text-sm">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Tell people what your organization is about..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  rows={3}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[var(--color-text)] font-semibold text-sm">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="club@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={255}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-[var(--color-text)] font-semibold text-sm">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>

              {/* Terms & Conditions Checkbox */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms-org"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[var(--color-border)] bg-[var(--color-bg)]/60 accent-[var(--color-accent)] cursor-pointer shrink-0"
                />
                <label htmlFor="terms-org" className="text-xs text-[var(--color-text-muted)] leading-relaxed cursor-pointer">
                  I agree to the{" "}
                  <Link href="/terms" target="_blank" className="text-[var(--color-accent)] hover:underline font-semibold">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy" target="_blank" className="text-[var(--color-accent)] hover:underline font-semibold">
                    Privacy Policy
                  </Link>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="w-full h-12 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold text-lg hover:bg-[var(--color-accent-strong)] transition-all mt-8 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? "Registering..." : "Register Organization"}
            </button>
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
              className="w-full mt-6 h-12 rounded-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-strong)] text-white font-bold text-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              onClick={() => {
                window.location.href = `${API_URL}/auth/42`;
              }}
            >
              <Logo42 className="w-5 h-5" />
              Sign up with 42 School
            </button>
          </div>

          {/* Links */}
          <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
            Just a user?{" "}
            <Link href="/signup/user" className="text-[var(--color-accent)] font-semibold hover:underline" prefetch={true}>Sign up as User</Link>
            {" · "}
            <Link href="/login" className="text-[var(--color-accent)] font-semibold hover:underline" prefetch={true}>Log in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
