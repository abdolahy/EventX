"use client";

// Read-only account summary: role badge + member-since date.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

type Props = {
  createdAt?: string | null;
  role?: string | null;
  isOrganizer?: boolean;
};

export function AccountInfoCard({ createdAt, role, isOrganizer }: Props) {
  const roleLabel =
    role === "ADMIN" || role === "SUPER_ADMIN"
      ? "Admin"
      : isOrganizer
        ? "Organizer"
        : "Regular User";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mt-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
          <iconRegistry.calendar className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h3 className="font-semibold text-white">Account Information</h3>
          <p className="text-xs text-white/50">
            Member since {createdAt ? new Date(createdAt).toLocaleDateString() : "N/A"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className="border-[var(--color-accent)]/50 text-[var(--color-accent)]">
          {roleLabel}
        </Badge>
        {isOrganizer && (
          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
            Active Organizer
          </Badge>
        )}
      </div>
    </motion.div>
  );
}
