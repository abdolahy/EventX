// Icon-only button with mandatory accessible label. Enforces a11y by
// requiring `label` (used for aria-label and tooltip) while hiding
// the text visually.

import type { ComponentProps } from "react";
import { type DSIconSize, type DSIconTone } from "@/UI/tokens";
import { DSIcon, type DSIconName } from "@/UI/icons";
import { DSButton } from "./DSButton";

type DSIconButtonProps = Omit<ComponentProps<typeof DSButton>, "children"> & {
  icon: DSIconName;
  label: string;
  iconSize?: DSIconSize;
  iconTone?: DSIconTone;
};

export function DSIconButton({
  icon,
  label,
  iconSize = "sm",
  iconTone = "default",
  size,
  ...props
}: DSIconButtonProps) {
  return (
    <DSButton
      data-slot="ds-icon-button"
      size={size ?? "icon"}
      aria-label={label}
      title={label}
      {...props}
    >
      <DSIcon name={icon} size={iconSize} tone={iconTone} />
    </DSButton>
  );
}
