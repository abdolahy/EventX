// Text input with optional leading/trailing icons. Wraps shadcn Input
// and handles padding adjustments when icons are present.

import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { DSIcon, type DSIconName } from "@/design-system/icons";
import { type DSIconTone } from "@/design-system/tokens";
import { cn } from "@/lib/utils";

type DSInputProps = ComponentProps<typeof Input> & {
  startIcon?: DSIconName;
  endIcon?: DSIconName;
  iconTone?: DSIconTone;
};

export function DSInput({
  className,
  startIcon,
  endIcon,
  iconTone = "muted",
  ...props
}: DSInputProps) {
  if (!startIcon && !endIcon) {
    return <Input data-slot="ds-input" className={className} {...props} />;
  }

  return (
    <div className="relative">
      {startIcon ? (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
          <DSIcon name={startIcon} size="sm" tone={iconTone} />
        </span>
      ) : null}

      <Input
        data-slot="ds-input"
        className={cn(
          startIcon && "pl-9",
          endIcon && "pr-9",
          className,
        )}
        {...props}
      />

      {endIcon ? (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <DSIcon name={endIcon} size="sm" tone={iconTone} />
        </span>
      ) : null}
    </div>
  );
}

export type { DSInputProps };
