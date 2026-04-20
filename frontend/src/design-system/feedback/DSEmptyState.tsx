// Placeholder for empty lists or zero-result states. Provides a
// consistent layout (icon, title, description, optional action) so
// empty views feel intentional rather than broken.

import type { ReactNode } from "react";
import { DSIcon, type DSIconName } from "@/design-system/icons";
import { cn } from "@/lib/utils";

type DSEmptyStateProps = {
  title: string;
  description?: string;
  icon?: DSIconName;
  action?: ReactNode;
  className?: string;
};

export function DSEmptyState({
  title,
  description,
  icon = "recommend",
  action,
  className,
}: DSEmptyStateProps) {
  return (
    <section
      data-slot="ds-empty-state"
      className={cn(
        "rounded-xl border border-dashed border-border px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
        <DSIcon name={icon} size="md" tone="muted" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </section>
  );
}
