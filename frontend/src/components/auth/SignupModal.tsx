"use client";

// Signup modal used by the landing / navbar flow.
//
// Handles two account types (regular user vs. organization) inside a
// single form; the extra "organization name / description" fields only
// render for the "org" variant. Organizations land in a PENDING state
// and must be approved by an admin before they can publish events.

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { InputWithLabel as Input } from "@/components/ui/InputWithLabel";
import { Label } from "@/components/ui/label";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import Link from "next/link";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { authApi, setTokens } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { logDebug } from "@/lib/logger";
import { showNavProgress } from "@/lib/showNavProgress";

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

      showNavProgress();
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
      <div className="w-full max-w-lg bg-gray-800 rounded-lg p-8 relative max-h-[90vh] overflow-y-auto">
          <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
            <iconRegistry.x className="w-6 h-6" />
          </button>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">Create an Account</h2>
            <p className="text-gray-400">Join EventX to discover and host events.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setAccountType('user')}
              className={`py-3 rounded-md text-center font-semibold transition-colors ${accountType === 'user' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
              I'm an Attendee
            </button>
            <button
              type="button"
              onClick={() => setAccountType('org')}
              className={`py-3 rounded-md text-center font-semibold transition-colors ${accountType === 'org' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
              I'm an Organizer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {accountType === 'user' ? (
              <>
                <Input label="Full Name" placeholder="John Doe" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required />
                <Input label="Username" placeholder="john_doe" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required pattern="[A-Za-z0-9_]{3,30}" />
              </>
            ) : (
              <>
                <Input label="Organization Name" placeholder="Tech Events Inc" value={formData.orgName} onChange={(e) => setFormData({ ...formData, orgName: e.target.value })} required />
                <Input label="Username" placeholder="tech_events" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required pattern="[A-Za-z0-9_]{3,30}" />
                <Input label="Description (optional)" placeholder="We organize amazing tech events" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </>
            )}
            <Input label="Email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            <Input label="Password" type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required minLength={8} />

            <div className="flex items-start gap-3 pt-2">
              <input type="checkbox" id="terms-modal" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-1 h-4 w-4 rounded accent-purple-600" />
              <label htmlFor="terms-modal" className="text-sm text-gray-400">
                I agree to the{' '}
                <Link href="/terms" target="_blank" className="text-purple-400 hover:underline">
                  Terms & Conditions
                </Link>{' '}
                and{' '}
                <Link href="/privacy-policy" target="_blank" className="text-purple-400 hover:underline">
                  Privacy Policy
                </Link>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="w-full py-3 rounded-md bg-purple-600 text-white font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <ArrowRightIcon className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToLogin?.();
              }}
              className="text-purple-400 hover:underline font-semibold"
            >
              Log in
            </button>
          </div>
        </div>
    </div>,
    document.body
  );
}
