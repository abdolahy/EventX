"use client";

// Pill-style tab nav for the org dashboard. Swaps the visible section
// between "Events" (events list) and "Members" (requests + roster).

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Badge } from "@/components/ui/badge";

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
      <div
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        className="flex p-1 w-fit"
      >
        <button
          onClick={() => onChange("events")}
          style={
            active === "events"
              ? { background: '#1a8cff', borderRadius: 2 }
              : { background: 'transparent', borderRadius: 2 }
          }
          className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium transition-all ${
            active === "events" ? "text-white" : "text-[#8a8fa8] hover:text-white"
          }`}
        >
          <iconRegistry.calendar className="w-4 h-4" />
          Events
          <Badge variant="secondary" className="ml-1 text-[10px]" style={{ background: 'var(--color-surface-soft)', color: '#8a8fa8' }}>
            {eventCount}
          </Badge>
        </button>
        <button
          onClick={() => onChange("members")}
          style={
            active === "members"
              ? { background: '#1a8cff', borderRadius: 2 }
              : { background: 'transparent', borderRadius: 2 }
          }
          className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium transition-all ${
            active === "members" ? "text-white" : "text-[#8a8fa8] hover:text-white"
          }`}
        >
          <iconRegistry.users className="w-4 h-4" />
          Members
          {pendingRequestCount > 0 && (
            <span className="ml-1 w-5 h-5 bg-red-500 text-white text-[10px] flex items-center justify-center" style={{ borderRadius: 2 }}>
              {pendingRequestCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
