"use client";

import type { IconComponent } from "@/design-system/icons/iconRegistry";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { cn } from "@/lib/utils";

type Props = {
  icon: IconComponent;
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
      style={
        selected
          ? { border: '2px solid #1a8cff', background: 'rgba(26,140,255,0.1)', borderRadius: 2 }
          : { border: '2px solid var(--color-border)', background: 'var(--color-surface-soft)', borderRadius: 2 }
      }
      className="relative flex items-start gap-4 p-5 transition-all text-left hover:border-[var(--color-accent)]/40"
    >
      {selected && (
        <div
          style={{ background: '#1a8cff', borderRadius: 2 }}
          className="absolute top-3 right-3 h-6 w-6 flex items-center justify-center"
        >
          <iconRegistry.check className="h-4 w-4 text-[var(--color-accent-contrast)]" />
        </div>
      )}
      <div className={cn("h-12 w-12 flex items-center justify-center shrink-0", iconColor)}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h4 className={cn("font-semibold", selected ? "text-[var(--color-accent)]" : "text-white")}>{title}</h4>
        <p className="text-sm text-[#8a8fa8] mt-1">{description}</p>
      </div>
    </button>
  );
}
