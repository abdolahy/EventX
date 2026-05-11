"use client";

// "Visibility" section: PUBLIC vs PRIVATE selector.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { OptionCard } from "./OptionCard";

type Props = {
  value: "PUBLIC" | "PRIVATE";
  onChange: (v: "PUBLIC" | "PRIVATE") => void;
};

export function EventVisibilitySection({ value, onChange }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-[var(--color-accent)] mb-2">
        <iconRegistry.globe className="w-5 h-5" />
        <span className="text-sm font-semibold uppercase tracking-wide">Visibility</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <OptionCard
          icon={iconRegistry.globe}
          iconColor="bg-emerald-500/20 text-emerald-400"
          title="Public Event"
          description="Visible to everyone on the platform"
          selected={value === "PUBLIC"}
          onClick={() => onChange("PUBLIC")}
        />
        <OptionCard
          icon={iconRegistry.lock}
          iconColor="bg-[rgba(26,140,255,0.15)] text-[#4aa8ff]"
          title="Private Event"
          description="Invite-only, hidden from public"
          selected={value === "PRIVATE"}
          onClick={() => onChange("PRIVATE")}
        />
      </div>
    </section>
  );
}
