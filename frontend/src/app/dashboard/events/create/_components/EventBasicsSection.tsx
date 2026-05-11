"use client";

// "Event Details" form section: title + description.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { EventFormValues } from "../_schema";

type Props = {
  register: UseFormRegister<EventFormValues>;
  errors: FieldErrors<EventFormValues>;
};

export function EventBasicsSection({ register, errors }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-[var(--color-accent)] mb-2">
        <iconRegistry.sparkles className="w-5 h-5" />
        <span className="text-sm font-semibold uppercase tracking-wide">Event Details</span>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title" className="text-white/80">
          Event Title <span className="text-[var(--color-accent-strong)]">*</span>
        </Label>
        <Input
          id="title"
          placeholder="Give your event a catchy name"
          {...register("title")}
          className="text-white placeholder:text-[#8a8fa8] h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
          style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        />
        {errors.title && <p className="text-sm text-red-400">{String(errors.title.message)}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-white/80">
          Description
        </Label>
        <Textarea
          id="description"
          placeholder="Tell people what your event is about..."
          rows={4}
          {...register("description")}
          className="text-white placeholder:text-[#8a8fa8] focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20 resize-none"
          style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        />
      </div>
    </section>
  );
}
