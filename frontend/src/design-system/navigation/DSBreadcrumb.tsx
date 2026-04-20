// Breadcrumb trail for hierarchical navigation. Last item renders as
// plain text (current page); earlier items are links.

import Link from "next/link";
import { DSIcon } from "@/design-system/icons";
import { cn } from "@/lib/utils";

export type DSBreadcrumbItem = {
  label: string;
  href?: string;
};

type DSBreadcrumbProps = {
  items: DSBreadcrumbItem[];
  className?: string;
};

export function DSBreadcrumb({ items, className }: DSBreadcrumbProps) {
  return (
    <nav data-slot="ds-breadcrumb" aria-label="Breadcrumb" className={className}>
      <ol className={cn("flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground", className)}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-foreground transition-colors" prefetch={true}>
                  {item.label}
                </Link>
              ) : (
                <span className={cn(isLast && "text-foreground font-medium")}>{item.label}</span>
              )}
              {!isLast ? <DSIcon name="chevronRight" size="xs" tone="muted" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
