import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    "group/button inline-flex shrink-0 items-center justify-center",
    "font-semibold uppercase tracking-widest whitespace-nowrap select-none",
    "transition-all duration-200 outline-none",
    "disabled:pointer-events-none disabled:opacity-40",
    "focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/50 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-bg)]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-[var(--color-accent)] text-[var(--color-accent-contrast)]",
          "hover:brightness-110 active:brightness-90",
          "border border-[var(--color-accent)]",
        ].join(" "),
        outline: [
          "border border-[var(--color-accent)]/50 text-[var(--color-accent)]",
          "hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)]/8",
          "active:bg-[var(--color-accent)]/15",
        ].join(" "),
        secondary: [
          "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]",
          "hover:border-[var(--color-accent)]/30 hover:text-[var(--color-text)]",
        ].join(" "),
        ghost: [
          "text-[var(--color-text-muted)]",
          "hover:text-[var(--color-accent)] hover:bg-[var(--color-accent)]/6",
        ].join(" "),
        destructive: [
          "border border-red-500/30 bg-red-500/10 text-red-400",
          "hover:bg-red-500/20 hover:border-red-500/50",
        ].join(" "),
        link: [
          "text-[var(--color-accent)] underline-offset-4",
          "hover:underline",
        ].join(" "),
      },
      size: {
        default: "h-9 px-5 text-[10px] gap-2 rounded-sm",
        xs:      "h-6 px-3 text-[9px]  gap-1.5 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        sm:      "h-7 px-4 text-[9px]  gap-1.5 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg:      "h-11 px-7 text-[11px] gap-2.5 rounded-sm",
        xl:      "h-14 px-10 text-xs gap-3 rounded-sm",
        icon:    "size-9 rounded-sm",
        "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-11 rounded-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
