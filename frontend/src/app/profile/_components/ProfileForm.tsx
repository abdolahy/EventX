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
  email: string;
  isPrivate: boolean;
  setIsPrivate: (v: boolean) => void;
  saving: boolean;
  onSave: () => void;
};

export function ProfileForm({
  firstName, setFirstName,
  lastName, setLastName,
  username,
  email,
  isPrivate, setIsPrivate,
  saving,
  onSave,
}: Props) {
  const inputStyle = {
    background: 'var(--color-surface-soft)',
    border: '1px solid var(--color-border)',
    borderRadius: 2,
    color: '#fff',
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="border border-[var(--color-border)] bg-[var(--color-surface)] p-8"
      style={{ borderRadius: 2 }}
    >
      <div className="flex items-center gap-2 mb-6" style={{ color: '#1a8cff' }}>
        <iconRegistry.sparkles className="w-5 h-5" />
        <span className="text-[11px] font-bold uppercase tracking-[0.3em]">Personal Information</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium flex items-center gap-2 mb-2" style={{ color: 'rgba(255,255,255,0.8)' }}>
            <iconRegistry.mail className="w-4 h-4" style={{ color: '#1a8cff' }} />
            Email Address
          </label>
          <Input
            value={email}
            disabled
            className="h-12 border-0"
            style={{ ...inputStyle, color: 'rgba(255,255,255,0.5)' }}
          />
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Email cannot be changed</p>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block" style={{ color: 'rgba(255,255,255,0.8)' }}>
            First Name <span style={{ color: '#4aa8ff' }}>*</span>
          </label>
          <Input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="h-12 border-0 placeholder:text-white/30"
            style={inputStyle}
            maxLength={100}
            placeholder="Your first name"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block" style={{ color: 'rgba(255,255,255,0.8)' }}>
            Last Name <span style={{ color: '#4aa8ff' }}>*</span>
          </label>
          <Input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="h-12 border-0 placeholder:text-white/30"
            style={inputStyle}
            maxLength={100}
            placeholder="Your last name"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-sm font-medium flex items-center gap-2 mb-2" style={{ color: 'rgba(255,255,255,0.8)' }}>
            <iconRegistry.atSign className="w-4 h-4" style={{ color: '#1a8cff' }} />
            Username
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.4)' }}>@</span>
            <Input
              value={username}
              disabled
              className="h-12 border-0 placeholder:text-white/30 pl-10"
              style={{ ...inputStyle, color: 'rgba(255,255,255,0.6)' }}
              maxLength={30}
              placeholder="username"
            />
          </div>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Your public handle is assigned once and cannot be changed.</p>
        </div>

        <div className="sm:col-span-2 mt-4">
          <label className="text-sm font-medium flex items-center gap-2 mb-3" style={{ color: 'rgba(255,255,255,0.8)' }}>
            <iconRegistry.shield className="w-4 h-4" style={{ color: '#1a8cff' }} />
            Profile Privacy
          </label>
          <div
            className="flex items-center gap-4 p-4"
            style={{
              background: 'var(--color-surface-soft)',
              border: '1px solid var(--color-border)',
              borderRadius: 2,
            }}
          >
            <div className="flex-1">
              <p className="text-sm text-white font-medium">
                {isPrivate ? "Private Profile" : "Public Profile"}
              </p>
              <p className="text-xs mt-1" style={{ color: '#8a8fa8' }}>
                {isPrivate
                  ? "Only your friends can view your full profile and events"
                  : "Anyone can view your profile, events, and send you messages"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className="relative inline-flex h-7 w-12 items-center transition-colors"
              style={{
                background: isPrivate ? '#1a8cff' : 'rgba(255,255,255,0.2)',
                borderRadius: 999,
              }}
            >
              <span
                className="inline-block h-5 w-5 transform bg-white transition-transform"
                style={{
                  borderRadius: 999,
                  transform: isPrivate ? 'translateX(24px)' : 'translateX(4px)',
                }}
              />
            </button>
          </div>
        </div>
      </div>

      <div
        className="mt-8 pt-6 flex items-center justify-between"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-2 text-sm" style={{ color: '#8a8fa8' }}>
          <iconRegistry.shield className="w-4 h-4" />
          <span>Your information is securely stored</span>
        </div>
        <Button
          onClick={onSave}
          disabled={saving}
          className="font-bold px-8 h-12 group text-white"
          style={{ background: '#1a8cff', borderRadius: 2 }}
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
