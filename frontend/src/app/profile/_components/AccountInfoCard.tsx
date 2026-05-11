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
      style={{ borderRadius: 2 }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className="h-10 w-10 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(26,140,255,0.2), rgba(74,168,255,0.2))',
            borderRadius: 2,
          }}
        >
          <iconRegistry.calendar className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h3 className="font-semibold text-white">Account Information</h3>
          <p className="text-xs" style={{ color: '#8a8fa8' }}>
            Member since {createdAt ? new Date(createdAt).toLocaleDateString() : "N/A"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge
          variant="outline"
          className="font-medium"
          style={{
            border: '1px solid rgba(26,140,255,0.5)',
            color: '#1a8cff',
            borderRadius: 2,
          }}
        >
          {roleLabel}
        </Badge>
        {isOrganizer && (
          <Badge
            className="font-medium"
            style={{
              background: 'rgba(74,222,128,0.15)',
              color: '#4ade80',
              border: '1px solid rgba(74,222,128,0.3)',
              borderRadius: 2,
            }}
          >
            Active Organizer
          </Badge>
        )}
      </div>
    </motion.div>
  );
}
