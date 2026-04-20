// Convenience wrapper around shadcn Card that accepts title, description,
// action, and footer as props. Keeps card markup consistent and terse.

import type { ComponentProps, ReactNode } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DSCardProps = ComponentProps<typeof Card> & {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  contentClassName?: string;
};

export function DSCard({
  className,
  title,
  description,
  action,
  footer,
  children,
  contentClassName,
  ...props
}: DSCardProps) {
  const hasHeader = Boolean(title || description || action);

  return (
    <Card data-slot="ds-card" className={className} {...props}>
      {hasHeader ? (
        <CardHeader>
          {title ? <CardTitle>{title}</CardTitle> : null}
          {description ? <CardDescription>{description}</CardDescription> : null}
          {action ? <CardAction>{action}</CardAction> : null}
        </CardHeader>
      ) : null}

      <CardContent className={cn(!hasHeader && "pt-4", contentClassName)}>
        {children}
      </CardContent>

      {footer ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  );
}
