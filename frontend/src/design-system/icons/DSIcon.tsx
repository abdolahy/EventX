// Renders an icon from the registry with preset size and tone classes.
// Always aria-hidden; pair with visible text or aria-label on parent.

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { dsIconSizes, dsIconTones, type DSIconSize, type DSIconTone } from "@/design-system/tokens";
import { iconRegistry, type DSIconName } from "./iconRegistry";

type DSIconProps = Omit<ComponentProps<"svg">, "name"> & {
  name: DSIconName;
  size?: DSIconSize;
  tone?: DSIconTone;
};

export function DSIcon({
  name,
  size = "md",
  tone = "default",
  className,
  ...props
}: DSIconProps) {
  const IconComponent = iconRegistry[name];

  return (
    <IconComponent
      aria-hidden="true"
      className={cn(dsIconSizes[size], dsIconTones[tone], className)}
      {...props}
    />
  );
}
