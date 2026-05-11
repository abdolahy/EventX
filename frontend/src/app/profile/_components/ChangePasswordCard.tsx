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

  const inputStyle = {
    background: 'var(--color-surface-soft)',
    border: '1px solid var(--color-border)',
    borderRadius: 2,
    color: '#fff',
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
      style={{ borderRadius: 2 }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 flex items-center justify-center"
            style={{ background: 'rgba(26,140,255,0.1)', borderRadius: 2 }}
          >
            <iconRegistry.lock className="h-5 w-5 text-[var(--color-accent)]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Password</h3>
            <p className="text-xs" style={{ color: '#8a8fa8' }}>Change the password used to sign in</p>
          </div>
        </div>
        {!open && (
          <Button
            variant="outline"
            size="sm"
            className="text-white"
            style={{
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 2,
            }}
            onClick={() => setOpen(true)}
          >
            Change
          </Button>
        )}
      </div>

      {open && (
        <form onSubmit={submit} className="mt-5 grid gap-3">
          <div>
            <label
              className="text-xs uppercase tracking-wide"
              style={{ color: '#8a8fa8' }}
            >
              Current password
            </label>
            <Input
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
              className="mt-1 border-0"
              style={inputStyle}
            />
          </div>
          <div>
            <label
              className="text-xs uppercase tracking-wide"
              style={{ color: '#8a8fa8' }}
            >
              New password
            </label>
            <Input
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              required
              minLength={8}
              className="mt-1 border-0"
              style={inputStyle}
            />
          </div>
          <div>
            <label
              className="text-xs uppercase tracking-wide"
              style={{ color: '#8a8fa8' }}
            >
              Confirm new password
            </label>
            <Input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={8}
              className="mt-1 border-0"
              style={inputStyle}
            />
          </div>
          <div className="flex items-center gap-2 pt-2">
            <Button
              type="submit"
              disabled={submitting}
              className="font-semibold text-white"
              style={{ background: '#1a8cff', borderRadius: 2 }}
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
              className="hover:text-white"
              style={{ color: '#8a8fa8', borderRadius: 2 }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </motion.section>
  );
}
