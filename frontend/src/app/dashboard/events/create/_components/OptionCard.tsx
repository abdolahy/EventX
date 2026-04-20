"use client";

import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  icon: LucideIcon;
  iconColor: string;
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
};

export function OptionCard({ icon: Icon, iconColor, title, description, selected, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex items-start gap-4 p-5 rounded-2xl border-2 transition-all text-left",
        selected
          ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 ring-2 ring-[var(--color-accent)]/30 shadow-lg shadow-[var(--color-accent)]/10"
          : "border-white/10 bg-white/5 hover:border-white/20"
      )}
    >
      {selected && (
        <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-[var(--color-accent)] flex items-center justify-center">
          <Check className="h-4 w-4 text-[var(--color-accent-contrast)]" />
        </div>
      )}
      <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0", iconColor)}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h4 className={cn("font-semibold", selected ? "text-[var(--color-accent)]" : "text-white")}>{title}</h4>
        <p className="text-sm text-white/50 mt-1">{description}</p>
      </div>
    </button>
  );
}
