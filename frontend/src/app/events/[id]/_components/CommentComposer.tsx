"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  hasUser: boolean;
};

export function CommentComposer({ value, onChange, onSubmit, submitting, hasUser }: Props) {
  return (
    <div className="mb-6 space-y-3">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hasUser ? "Share your thoughts..." : "Log in to write a comment"}
        className="w-full min-h-24 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
        maxLength={1000}
        disabled={submitting}
      />
      <div className="flex items-center justify-between">
        <p className="text-xs text-white/40">{value.length}/1000</p>
        <Button
          size="sm"
          onClick={onSubmit}
          disabled={submitting || value.trim().length === 0}
          className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold rounded-full px-5"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Comment"}
        </Button>
      </div>
    </div>
  );
}
