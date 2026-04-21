"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  hasUser: boolean;
  onLoginClick?: () => void;
};

export function CommentComposer({ value, onChange, onSubmit, submitting, hasUser, onLoginClick }: Props) {
  return (
    <div className="mb-6 space-y-3">
      {hasUser ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Share your thoughts..."
          className="w-full min-h-24 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
          maxLength={1000}
          disabled={submitting}
        />
      ) : (
        <div
          onClick={onLoginClick}
          className="w-full min-h-24 rounded-xl border border-white/10 bg-white/5 text-white/30 px-4 py-3 text-sm cursor-pointer hover:bg-white/10 hover:border-[var(--color-accent)]/30 transition-colors flex items-center justify-center"
        >
          <span>🔒 Log in to write a comment</span>
        </div>
      )}
      {hasUser ? (
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/40">{value.length}/1000</p>
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={submitting || value.trim().length === 0}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold rounded-full px-5"
          >
            {submitting ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Post Comment"}
          </Button>
        </div>
      ) : (
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={onLoginClick}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold rounded-full px-5"
          >
            Log in to Comment
          </Button>
        </div>
      )}
    </div>
  );
}
