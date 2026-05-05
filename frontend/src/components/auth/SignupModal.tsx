"use client";

// Signup modal used by the landing / navbar flow.
//
// Handles two account types (regular user vs. organization) inside a
// single form; the extra "organization name / description" fields only
// render for the "org" variant. Organizations land in a PENDING state
// and must be approved by an admin before they can publish events.

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import Link from "next/link";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { authApi, setTokens } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { logDebug } from "@/lib/logger";

interface SignupModalProps {
  onClose: () => void;
  onSwitchToLogin?: () => void;
}

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,30}$/;

export function SignupModal({ onClose, onSwitchToLogin }: SignupModalProps) {
  const router = useProgressRouter();
  const { refreshUser } = useAuth();
  const ArrowRightIcon = iconRegistry.arrowRight;
  const [accountType, setAccountType] = useState<"user" | "org">("user");
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    orgName: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!acceptedTerms) {
      toast.error("You must accept the Terms & Conditions and Privacy Policy");
      return;
    }
    if (!formData.email.trim() || !formData.password.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (accountType === "user" && !formData.fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (!formData.username.trim()) {
      toast.error("Please enter a username");
      return;
    }
    if (!USERNAME_PATTERN.test(formData.username.trim())) {
      toast.error("Username must be 3-30 characters and use only letters, numbers, and underscores");
      return;
    }
    if (accountType === "org" && !formData.orgName.trim()) {
      toast.error("Please enter your organization name");
      return;
    }
    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      let firstName = "";
      let lastName = "";

      if (accountType === "user") {
        const nameParts = formData.fullName.trim().split(" ");
        firstName = nameParts[0] || "";
        lastName = nameParts.slice(1).join(" ") || nameParts[0];
      } else {
        firstName = formData.orgName.trim();
        lastName = "Organization";
      }

      const data = await authApi.register({
        email: formData.email.trim(),
        password: formData.password,
        firstName,
        lastName,
        username: formData.username.trim(),
        isOrganizer: accountType === "org",
        organizationName: accountType === "org" ? formData.orgName.trim() : undefined,
        organizationDescription:
          accountType === "org" ? formData.description.trim() || undefined : undefined,
      });

      logDebug("[SignupModal] Registration response:", {
        onboardingCompleted: data.user.onboardingCompleted,
        isOrganizer: data.user.isOrganizer,
      });

      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      logDebug("[SignupModal] After refreshUser, redirecting to interests page");

      if (accountType === "org") {
        toast.success("Organization registered! Awaiting admin approval.");
        router.push("/dashboard/org");
      } else {
        toast.success("Account created! Pick your interests to continue.");
        router.push("/onboarding/interests");
      }
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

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
          <h2
            className="text-3xl font-bold text-[var(--color-text)] mb-2 tracking-tight"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            Join{" "}
            <span className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
              EventX
            </span>
          </h2>
          <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            Create your account to get started
          </p>
        </div>

        {/* Account Type Selector */}
        <div className="flex gap-4 mb-8">
          <button
            type="button"
            onClick={() => setAccountType("user")}
            className={`flex-1 rounded-2xl p-5 transition-all cursor-pointer ${
              accountType === "user"
                ? "surface border-2 !border-[var(--color-accent)]"
                : "bg-[var(--color-bg)]/60 border border-[var(--color-border)] hover:bg-[var(--color-surface-soft)]"
            }`}
          >
            <iconRegistry.userPlus className={`h-7 w-7 mx-auto mb-2 ${accountType === "user" ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"}`} />
            <p className={`font-semibold text-sm ${accountType === "user" ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)]"}`}>Attend Events</p>
            <p className={`text-xs mt-1 ${accountType === "user" ? "text-[var(--color-text-muted)]" : "text-[var(--color-text-muted)]/60"}`}>Discover &amp; book</p>
          </button>
          <button
            type="button"
            onClick={() => setAccountType("org")}
            className={`flex-1 rounded-2xl p-5 transition-all cursor-pointer ${
              accountType === "org"
                ? "surface border-2 !border-[var(--color-accent-strong)]"
                : "bg-[var(--color-bg)]/60 border border-[var(--color-border)] hover:bg-[var(--color-surface-soft)]"
            }`}
          >
            <iconRegistry.building className={`h-7 w-7 mx-auto mb-2 ${accountType === "org" ? "text-[var(--color-accent-strong)]" : "text-[var(--color-text-muted)]"}`} />
            <p className={`font-semibold text-sm ${accountType === "org" ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)]"}`}>Host Events</p>
            <p className={`text-xs mt-1 ${accountType === "org" ? "text-[var(--color-text-muted)]" : "text-[var(--color-text-muted)]/60"}`}>Create &amp; manage</p>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {accountType === "user" ? (
            <>
              <div className="space-y-1.5">
                <Label className="text-[var(--color-text)] font-semibold text-sm">Full Name</Label>
                <Input
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[var(--color-text)] font-semibold text-sm">Username</Label>
                <Input
                  placeholder="john_doe"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_]{3,30}"
                />
                <p className="text-xs text-[var(--color-text-muted)]/60">3-30 characters. Letters, numbers, and underscores only.</p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label className="text-[var(--color-text)] font-semibold text-sm">Organization Name</Label>
                <Input
                  placeholder="Tech Events Inc"
                  value={formData.orgName}
                  onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[var(--color-text)] font-semibold text-sm">Username</Label>
                <Input
                  placeholder="tech_events"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_]{3,30}"
                />
                <p className="text-xs text-[var(--color-text-muted)]/60">3-30 characters. Letters, numbers, and underscores only.</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[var(--color-text)] font-semibold text-sm">Description (optional)</Label>
                <Input
                  placeholder="We organize amazing tech events"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
                />
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <Label className="text-[var(--color-text)] font-semibold text-sm">Email</Label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[var(--color-text)] font-semibold text-sm">Password</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="bg-[var(--color-bg)]/60 border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 rounded-xl h-11 focus:border-[var(--color-accent)] focus:ring-[var(--color-focus)]"
              required
              minLength={8}
            />
            <p className="text-xs text-[var(--color-text-muted)]/60">At least 8 characters</p>
          </div>

          {/* Terms & Conditions Checkbox */}
          <div className="flex items-start gap-3 mt-2">
            <input
              type="checkbox"
              id="terms-modal"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--color-border)] bg-[var(--color-bg)]/60 accent-[var(--color-accent)] cursor-pointer shrink-0"
            />
            <label htmlFor="terms-modal" className="text-xs text-[var(--color-text-muted)] leading-relaxed cursor-pointer">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-[var(--color-accent)] hover:underline font-semibold" prefetch={true}>
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy-policy" target="_blank" className="text-[var(--color-accent)] hover:underline font-semibold" prefetch={true}>
                Privacy Policy
              </Link>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !acceptedTerms}
            className="w-full h-12 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold text-base hover:bg-[var(--color-accent-strong)] transition-all mt-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group flex items-center justify-center gap-2"
          >
            {loading ? "Creating account..." : "Create Account"}
            {!loading && <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        {/* Switch to login */}
        <p className="text-center text-[var(--color-text-muted)] text-sm mt-6">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchToLogin?.();
            }}
            className="text-[var(--color-accent)] hover:text-[var(--color-accent-strong)] hover:underline font-semibold cursor-pointer"
          >
            Log in
          </button>
        </p>
      </div>
    </div>,
    document.body
  );
}
