"use client";

// Pill-style tab nav for the org dashboard. Swaps the visible section
// between "Events" (events list) and "Members" (requests + roster).

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type OrgTabKey = "events" | "members";

type Props = {
  active: OrgTabKey;
  onChange: (v: OrgTabKey) => void;
  eventCount: number;
  pendingRequestCount: number;
};

export function OrgTabs({ active, onChange, eventCount, pendingRequestCount }: Props) {
  return (
    <div className="mb-8">
      <div className="flex p-1 rounded-full bg-white/5 border border-white/10 w-fit">
        <button
          onClick={() => onChange("events")}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all",
            active === "events"
              ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)]"
              : "text-white/60 hover:text-white",
          )}
        >
          <iconRegistry.calendar className="w-4 h-4" />
          Events
          <Badge variant="secondary" className="ml-1 bg-[var(--color-bg)]/20 text-[var(--color-accent-contrast)] text-[10px]">
            {eventCount}
          </Badge>
        </button>
        <button
          onClick={() => onChange("members")}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all",
            active === "members"
              ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)]"
              : "text-white/60 hover:text-white",
          )}
        >
          <iconRegistry.users className="w-4 h-4" />
          Members
          {pendingRequestCount > 0 && (
            <span className="ml-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
              {pendingRequestCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
