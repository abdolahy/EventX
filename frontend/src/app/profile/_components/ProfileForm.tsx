"use client";

// Editable profile fields + privacy toggle + Save button.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  firstName: string;
  setFirstName: (v: string) => void;
  lastName: string;
  setLastName: (v: string) => void;
  username: string;
  setUsername: (v: string) => void;
  email: string;
  isPrivate: boolean;
  setIsPrivate: (v: boolean) => void;
  saving: boolean;
  onSave: () => void;
};

export function ProfileForm({
  firstName, setFirstName,
  lastName, setLastName,
  username, setUsername,
  email,
  isPrivate, setIsPrivate,
  saving,
  onSave,
}: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-3xl glass-card border border-white/10 p-8"
    >
      <div className="flex items-center gap-2 text-[var(--color-accent)] mb-6">
        <iconRegistry.sparkles className="w-5 h-5" />
        <span className="text-sm font-semibold uppercase tracking-wide">Personal Information</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
            <iconRegistry.mail className="w-4 h-4 text-[var(--color-accent)]" />
            Email Address
          </label>
          <Input value={email} disabled className="bg-white/5 border-white/10 text-white/50 rounded-xl h-12" />
          <p className="text-xs text-white/40 mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="text-sm font-medium text-white/80 mb-2 block">
            First Name <span className="text-[var(--color-accent-strong)]">*</span>
          </label>
          <Input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
            maxLength={100}
            placeholder="Your first name"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-white/80 mb-2 block">
            Last Name <span className="text-[var(--color-accent-strong)]">*</span>
          </label>
          <Input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
            maxLength={100}
            placeholder="Your last name"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
            <iconRegistry.atSign className="w-4 h-4 text-[var(--color-accent)]" />
            Username <span className="text-[var(--color-accent-strong)]">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">@</span>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 pl-10 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
              maxLength={30}
              placeholder="username"
            />
          </div>
          <p className="text-xs text-white/40 mt-1">This is your public handle. Use 3-30 letters, numbers, or underscores.</p>
        </div>

        <div className="sm:col-span-2 mt-4">
          <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-3">
            <iconRegistry.shield className="w-4 h-4 text-[var(--color-accent)]" />
            Profile Privacy
          </label>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex-1">
              <p className="text-sm text-white font-medium">
                {isPrivate ? "Private Profile" : "Public Profile"}
              </p>
              <p className="text-xs text-white/50 mt-1">
                {isPrivate
                  ? "Only your friends can view your full profile and events"
                  : "Anyone can view your profile, events, and send you messages"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                isPrivate ? "bg-[var(--color-accent)]" : "bg-white/20"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  isPrivate ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-white/50">
          <iconRegistry.shield className="w-4 h-4" />
          <span>Your information is securely stored</span>
        </div>
        <Button
          onClick={onSave}
          disabled={saving}
          className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-8 h-12 group"
        >
          {saving ? (
            <iconRegistry.loader className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <iconRegistry.save className="w-5 h-5 mr-2" />
              Save Changes
              <iconRegistry.chevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </Button>
      </div>
    </motion.section>
  );
}
