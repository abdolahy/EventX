// "Humble" button — an intentionally stripped-back button variant
// used on the marketing landing page. Separate from the shadcn Button
// in `components/ui/button.tsx` because the landing page wanted a
// distinct visual language (no pill shape, purpose-based colour).

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type HumbleButtonPurpose =
  | "default"
  | "validate"
  | "post"
  | "add"
  | "block"
  | "neutral"
  | "ghost";

export type HumbleButtonSize = "sm" | "md" | "lg";

interface HumbleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  purpose?: HumbleButtonPurpose;
  size?: HumbleButtonSize;
}

const sizeStyles: Record<HumbleButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

const purposeStyles: Record<HumbleButtonPurpose, string> = {
  default:
    "bg-[var(--color-accent)] text-[var(--color-accent-contrast)] hover:bg-[var(--color-accent-strong)]",
  validate:
    "bg-[var(--color-success)] text-white hover:brightness-110",
  post:
    "bg-[var(--color-info)] text-white hover:brightness-110",
  add:
    "bg-[var(--color-add)] text-[var(--color-accent-contrast)] hover:brightness-110",
  block:
    "bg-[var(--color-danger)] text-white hover:brightness-110",
  neutral:
    "bg-[var(--color-surface-soft)] text-[var(--color-text)] border border-[var(--color-border)] hover:bg-[var(--color-bg-soft)]",
  ghost:
    "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-soft)]",
};

export function HumbleButton({
  className,
  purpose = "default",
  size = "md",
  type,
  children,
  ...props
}: HumbleButtonProps) {
  return (
    <button
      type={type ?? "button"}
      className={cn(
        "focus-ring inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold tracking-wide shadow-sm transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        sizeStyles[size],
        purposeStyles[purpose],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
