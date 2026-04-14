import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLElement>;
type CardHeaderProps = HTMLAttributes<HTMLDivElement>;
type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;
type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export function HumbleCard({ className, ...props }: CardProps) {
  return <section className={cn("rounded-2xl", className)} {...props} />;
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
