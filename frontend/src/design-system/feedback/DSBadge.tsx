// Status badge with semantic tone colours. Wraps shadcn Badge with
// outline variant and adds optional leading dot for status indicators.

import type { ComponentProps } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const toneClasses = {
  neutral: "border-border text-foreground bg-transparent",
  success: "border-[hsl(var(--success))]/30 bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]",
  warning: "border-[hsl(var(--warning))]/30 bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]",
  danger: "border-[hsl(var(--danger))]/30 bg-[hsl(var(--danger))]/10 text-[hsl(var(--danger))]",
  info: "border-[hsl(var(--info))]/30 bg-[hsl(var(--info))]/10 text-[hsl(var(--info))]",
} as const;

type DSBadgeProps = ComponentProps<typeof Badge> & {
  tone?: keyof typeof toneClasses;
  showDot?: boolean;
};

export function DSBadge({
  tone = "neutral",
  showDot = false,
  className,
  children,
  ...props
}: DSBadgeProps) {
  return (
    <Badge
      data-slot="ds-badge"
      variant="outline"
      className={cn("gap-1.5", toneClasses[tone], className)}
      {...props}
    >
      {showDot ? (
        <span className="inline-block size-1.5 rounded-full bg-current" aria-hidden="true" />
      ) : null}
      {children}
    </Badge>
  );
}
