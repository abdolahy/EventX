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
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
      className="mb-8 p-8 md:p-10 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent)]/10 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start gap-4">
          <div
            style={{ background: '#1a8cff', borderRadius: 2 }}
            className="h-16 w-16 flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20"
          >
            <iconRegistry.building className="h-8 w-8 text-[var(--color-accent-contrast)]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">{orgProfile.name || "Organization"}</h1>
            <p className="text-[#8a8fa8] mt-1 max-w-md">
              {orgProfile.description || "Manage your events and community"}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => { showNavProgress(); router.push("/dashboard/events/create"); }}
            style={{ background: '#1a8cff', borderRadius: 2 }}
            className="font-bold px-6 text-white"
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
