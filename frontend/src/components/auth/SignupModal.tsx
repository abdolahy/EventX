"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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

function Field({
  label, type = "text", placeholder, value, onChange, required, minLength, pattern,
}: {
  label: string; type?: string; placeholder?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean; minLength?: number; pattern?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: '#8a8fa8' }}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        pattern={pattern}
        className="w-full h-11 px-4 text-sm text-white outline-none transition-all"
        style={{ background: '#0d0f1a', border: '1px solid #1e2235', borderRadius: 2 }}
        onFocus={e => (e.currentTarget.style.borderColor = '#1a8cff')}
        onBlur={e => (e.currentTarget.style.borderColor = '#1e2235')}
      />
    </div>
  );
}

export function SignupModal({ onClose, onSwitchToLogin }: SignupModalProps) {
  const router = useProgressRouter();
  const { refreshUser } = useAuth();
  const ArrowRightIcon = iconRegistry.arrowRight;
  const [accountType, setAccountType] = useState<"user" | "org">("user");
  const [formData, setFormData] = useState({ fullName: "", username: "", email: "", password: "", orgName: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const set = (key: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) { toast.error("You must accept the Terms & Conditions and Privacy Policy"); return; }
    if (!formData.email.trim() || !formData.password.trim()) { toast.error("Please fill in all required fields"); return; }
    if (accountType === "user" && !formData.fullName.trim()) { toast.error("Please enter your full name"); return; }
    if (!formData.username.trim()) { toast.error("Please enter a username"); return; }
    if (!USERNAME_PATTERN.test(formData.username.trim())) { toast.error("Username must be 3-30 characters: letters, numbers, underscores"); return; }
    if (accountType === "org" && !formData.orgName.trim()) { toast.error("Please enter your organization name"); return; }
    if (formData.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }

    setLoading(true);
    try {
      let firstName = "", lastName = "";
      if (accountType === "user") {
        const parts = formData.fullName.trim().split(" ");
        firstName = parts[0] || "";
        lastName = parts.slice(1).join(" ") || parts[0];
      } else {
        firstName = formData.orgName.trim();
        lastName = "Organization";
      }
      const data = await authApi.register({
        email: formData.email.trim(),
        password: formData.password,
        firstName, lastName,
        username: formData.username.trim(),
        isOrganizer: accountType === "org",
        organizationName: accountType === "org" ? formData.orgName.trim() : undefined,
        organizationDescription: accountType === "org" ? formData.description.trim() || undefined : undefined,
      });
      logDebug("[SignupModal] Registration response:", { onboardingCompleted: data.user.onboardingCompleted, isOrganizer: data.user.isOrganizer });
      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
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
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(8,9,15,0.85)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg p-8 relative overflow-y-auto"
        style={{ background: '#111420', border: '1px solid #1e2235', borderRadius: 2, maxHeight: '90vh' }}
      >
        <button type="button" onClick={onClose} className="absolute top-4 right-4 transition-colors hover:text-white" style={{ color: '#8a8fa8' }}>
          <iconRegistry.x className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-3" style={{ color: '#1a8cff' }}>GET STARTED</p>
          <h2 className="text-3xl font-bold text-white">Create your account</h2>
          <p className="text-sm mt-1" style={{ color: '#8a8fa8' }}>Join EventX to discover and host events.</p>
        </div>

        {/* Account type toggle */}
        <div className="grid grid-cols-2 gap-3 mb-6" style={{ border: '1px solid #1e2235', borderRadius: 2, padding: 4 }}>
          {(['user', 'org'] as const).map(type => (
            <button
              key={type}
              type="button"
              onClick={() => setAccountType(type)}
              className="py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all"
              style={{
                borderRadius: 1,
                background: accountType === type ? '#1a8cff' : 'transparent',
                color: accountType === type ? '#fff' : '#8a8fa8',
              }}
            >
              {type === 'user' ? "I'm an Attendee" : "I'm an Organizer"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {accountType === 'user' ? (
            <>
              <Field label="Full Name" placeholder="John Doe" value={formData.fullName} onChange={set('fullName')} required />
              <Field label="Username" placeholder="john_doe" value={formData.username} onChange={set('username')} required pattern="[A-Za-z0-9_]{3,30}" />
            </>
          ) : (
            <>
              <Field label="Organization Name" placeholder="Tech Events Inc" value={formData.orgName} onChange={set('orgName')} required />
              <Field label="Username" placeholder="tech_events" value={formData.username} onChange={set('username')} required pattern="[A-Za-z0-9_]{3,30}" />
              <Field label="Description (optional)" placeholder="We organize amazing tech events" value={formData.description} onChange={set('description')} />
            </>
          )}
          <Field label="Email" type="email" placeholder="you@example.com" value={formData.email} onChange={set('email')} required />
          <Field label="Password" type="password" placeholder="••••••••" value={formData.password} onChange={set('password')} required minLength={8} />

          <div className="flex items-start gap-3 pt-1">
            <input
              type="checkbox"
              id="terms-modal"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 h-4 w-4"
              style={{ accentColor: '#1a8cff' }}
            />
            <label htmlFor="terms-modal" className="text-sm" style={{ color: '#8a8fa8' }}>
              I agree to the{' '}
              <Link href="/terms" target="_blank" className="hover:underline" style={{ color: '#1a8cff' }}>Terms & Conditions</Link>
              {' '}and{' '}
              <Link href="/privacy-policy" target="_blank" className="hover:underline" style={{ color: '#1a8cff' }}>Privacy Policy</Link>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !acceptedTerms}
            className="w-full h-11 flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white transition-all hover:brightness-110 disabled:opacity-50"
            style={{ background: '#1a8cff', borderRadius: 2 }}
          >
            {loading ? 'Creating account...' : <>Create Account <ArrowRightIcon className="h-4 w-4" /></>}
          </button>
        </form>

        <p className="mt-6 text-center text-sm" style={{ color: '#8a8fa8' }}>
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => { onClose(); onSwitchToLogin?.(); }}
            className="font-semibold hover:underline"
            style={{ color: '#1a8cff' }}
          >
            Sign in
          </button>
        </p>
      </div>
    </div>,
    document.body
  );
}
