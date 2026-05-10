"use client";

// Member roster on the public org profile. Each row links to the
// member's public profile page so visitors can click through.
// All profiles use /public/username (username is mandatory).

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { PublicUserProfile } from "@/lib/api";

type Props = { members: PublicUserProfile[] };

export function MembersListCard({ members }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-[var(--color-surface)] border border-[var(--color-border)] border border-[var(--color-border)] p-6 mt-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
          <iconRegistry.users className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Members</h2>
          <p className="text-sm text-white/50">{members.length} total</p>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-white/50">No members yet</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {members.map((m) => {
            const content = (
              <>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0 overflow-hidden">
                  {m.avatarUrl ? (
                    <Image
                      src={m.avatarUrl}
                      alt={`${m.firstName} ${m.lastName}`}
                      width={40}
                      height={40}
                      unoptimized
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-bold text-[var(--color-accent)]">
                      {m.firstName?.[0] || m.username?.[0] || "U"}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">
                    {m.firstName} {m.lastName}
                  </p>
                  <p className="text-xs text-white/50 truncate">
                    @{m.username || m.id.slice(0, 8)}
                  </p>
                </div>
              </>
            );

            // Profile link requires username (which is now mandatory)
            if (!m.username) {
              return (
                <div
                  key={m.id}
                  className="bg-white/5 rounded-xl p-3 flex items-center gap-3 opacity-60 cursor-not-allowed"
                  title="User profile unavailable - username not set"
                >
                  {content}
                </div>
              );
            }

            return (
              <Link
                key={m.id}
                href={`/public/${m.username}`}
                className="bg-white/5 rounded-xl p-3 flex items-center gap-3 hover:bg-white/10 hover:ring-1 hover:ring-[var(--color-accent)]/30 transition-all"
                prefetch={true}
              >
                {content}
              </Link>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
