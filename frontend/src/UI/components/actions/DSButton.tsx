import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DSButtonProps = ComponentProps<typeof Button> & {
  emphasis?: "default" | "quiet" | "danger";
};

export function DSButton({
  className,
  emphasis = "default",
  variant,
  ...props
}: DSButtonProps) {
  const resolvedVariant =
    variant ??
    (emphasis === "quiet"
      ? "ghost"
      : emphasis === "danger"
        ? "destructive"
        : "default");

  return (
    <Button
      data-slot="ds-button"
      variant={resolvedVariant}
      className={cn("font-medium", className)}
      {...props}
    />
  );
}
