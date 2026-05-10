// "Humble" card — the marketing-landing counterpart to the generic
// shadcn card. Exported as a compound component (Card, CardHeader,
// CardTitle, CardDescription) so pages can compose the same spacing
// without each one re-implementing the bg-[var(--color-surface)] border border-[var(--color-border)] look.

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLElement>;
type CardHeaderProps = HTMLAttributes<HTMLDivElement>;
type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;
type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export function HumbleCard({ className, ...props }: CardProps) {
  return <section className={cn("", className)} {...props} />;
}

export function HumbleCardHeader({ className, ...props }: CardHeaderProps) {
  return <div className={cn("space-y-1", className)} {...props} />;
}

export function HumbleCardTitle({ className, ...props }: CardTitleProps) {
  return <h2 className={cn("font-display-humble text-xl", className)} {...props} />;
}

export function HumbleCardDescription({ className, ...props }: CardDescriptionProps) {
  return <p className={cn("humble-text-muted", className)} {...props} />;
}
