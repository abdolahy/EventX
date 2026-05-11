"use client";

// "Location" section: ONLINE vs PHYSICAL + free-text location input.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EventFormValues } from "../_schema";
import { OptionCard } from "./OptionCard";

type LocationType = "ONLINE" | "PHYSICAL";

type Props = {
  locationType: LocationType;
  onLocationTypeChange: (v: LocationType) => void;
  register: UseFormRegister<EventFormValues>;
};

export function EventLocationSection({ locationType, onLocationTypeChange, register }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-[var(--color-accent)] mb-2">
        <iconRegistry.mapPin className="w-5 h-5" />
        <span className="text-sm font-semibold uppercase tracking-wide">Location</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <OptionCard
          icon={iconRegistry.mapPin}
          iconColor="bg-blue-500/20 text-blue-400"
          title="Physical Location"
          description="In-person event at a venue"
          selected={locationType === "PHYSICAL"}
          onClick={() => onLocationTypeChange("PHYSICAL")}
        />
        <OptionCard
          icon={iconRegistry.sparkles}
          iconColor="bg-cyan-500/20 text-cyan-400"
          title="Online / Virtual"
          description="Remote event via video call"
          selected={locationType === "ONLINE"}
          onClick={() => onLocationTypeChange("ONLINE")}
        />
      </div>

      <div className="space-y-2 pt-2">
        <Label htmlFor="location" className="text-white/80">
          {locationType === "ONLINE" ? "Meeting Link / Platform" : "Venue / Address"}
          <span className="text-[#8a8fa8] ml-1">(Optional)</span>
        </Label>
        <Input
          id="location"
          placeholder={
            locationType === "ONLINE"
              ? "e.g., Zoom link, Google Meet, or Discord"
              : "e.g., Conference Hall B, 123 Main Street"
          }
          {...register("location")}
          className="text-white placeholder:text-[#8a8fa8] h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
          style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        />
      </div>
    </section>
  );
}
