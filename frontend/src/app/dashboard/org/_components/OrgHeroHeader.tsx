"use client";

// Org dashboard hero: org name + description + "Create Event" CTA + stat tiles.

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { showNavProgress } from "@/lib/showNavProgress";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";
import { OrgStats } from "./OrgStats";
import type { OrgEvent } from "./OrgEventCard";
import type { OrgProfile } from "../_hooks/useOrgDashboard";

type Props = {
  orgProfile: OrgProfile;
  events: OrgEvent[];
  upcomingCount: number;
  memberCount: number;
};

export function OrgHeroHeader({ orgProfile, events, upcomingCount, memberCount }: Props) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 rounded-3xl glass-card p-8 md:p-10 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[var(--color-accent)]/10 to-[var(--color-accent-strong)]/10 rounded-full blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20">
            <iconRegistry.building className="h-8 w-8 text-[var(--color-accent-contrast)]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">{orgProfile.name || "Organization"}</h1>
            <p className="text-white/60 mt-1 max-w-md">
              {orgProfile.description || "Manage your events and community"}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => { showNavProgress(); router.push("/dashboard/events/create"); }}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-6"
          >
            <iconRegistry.plusCircle className="w-4 h-4 mr-2" />
            Create Event
          </Button>
        </div>
      </div>

      <OrgStats events={events} upcomingCount={upcomingCount} memberCount={memberCount} />
    </motion.div>
  );
}
