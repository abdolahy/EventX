"use client";

// "Date & Time" section: start + end datetime pickers.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EventFormValues } from "../_schema";

type Props = {
  register: UseFormRegister<EventFormValues>;
  errors: FieldErrors<EventFormValues>;
};

export function EventScheduleSection({ register, errors }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-[var(--color-accent)] mb-2">
        <iconRegistry.calendar className="w-5 h-5" />
        <span className="text-sm font-semibold uppercase tracking-wide">Date & Time</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startTime" className="text-white/80">
            Start Time <span className="text-[var(--color-accent-strong)]">*</span>
          </Label>
          <Input
            id="startTime"
            type="datetime-local"
            {...register("startTime")}
            className="text-white h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20 [color-scheme:dark]"
            style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
          />
          {errors.startTime && <p className="text-sm text-red-400">{String(errors.startTime.message)}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="endTime" className="text-white/80">
            End Time <span className="text-[var(--color-text-muted)]/60">(Optional)</span>
          </Label>
          <Input
            id="endTime"
            type="datetime-local"
            {...register("endTime")}
            className="text-white h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20 [color-scheme:dark]"
            style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
          />
        </div>
      </div>
    </section>
  );
}
