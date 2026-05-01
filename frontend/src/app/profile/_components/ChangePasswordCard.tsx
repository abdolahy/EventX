"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api";

export function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setCurrent("");
    setNext("");
    setConfirm("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (next !== confirm) {
      toast.error("New passwords do not match");
      return;
    }
    if (current === next) {
      toast.error("New password must be different from current");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.changePassword(current, next);
      toast.success("Password updated");
      reset();
      setOpen(false);
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to change password";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 p-6 backdrop-blur"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center">
            <iconRegistry.lock className="h-5 w-5 text-[var(--color-accent)]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Password</h3>
            <p className="text-xs text-white/60">Change the password used to sign in</p>
          </div>
        </div>
        {!open && (
          <Button
            variant="outline"
            size="sm"
            className="border-white/20 text-white hover:bg-white/10"
            onClick={() => setOpen(true)}
          >
            Change
          </Button>
        )}
      </div>

      {open && (
        <form onSubmit={submit} className="mt-5 grid gap-3">
          <div>
            <label className="text-xs uppercase tracking-wide text-white/60">Current password</label>
            <Input
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-white/60">New password</label>
            <Input
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              required
              minLength={8}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-white/60">Confirm new password</label>
            <Input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={8}
              className="mt-1"
            />
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Button
              type="submit"
              disabled={submitting}
              className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-semibold"
            >
              {submitting ? "Updating..." : "Update password"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOpen(false);
                reset();
              }}
              disabled={submitting}
              className="text-white/70 hover:text-white"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </motion.section>
  );
}
