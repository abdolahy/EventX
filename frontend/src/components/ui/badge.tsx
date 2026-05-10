import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    "inline-flex items-center justify-center gap-1 shrink-0",
    "font-semibold uppercase tracking-widest whitespace-nowrap",
    "transition-colors duration-150",
    "[&>svg]:pointer-events-none [&>svg]:size-3!",
  ].join(" "),
  {
    variants: {
      variant: {
        default:     "h-5 px-2.5 text-[9px] rounded-sm bg-[var(--color-accent)] text-[var(--color-accent-contrast)]",
        secondary:   "h-5 px-2.5 text-[9px] rounded-sm border border-[var(--color-border)] text-[var(--color-text-muted)] bg-[var(--color-surface)]",
        destructive: "h-5 px-2.5 text-[9px] rounded-sm bg-red-500/15 text-red-400 border border-red-500/25",
        outline:     "h-5 px-2.5 text-[9px] rounded-sm border border-[var(--color-accent)]/40 text-[var(--color-accent)]",
        ghost:       "h-5 px-2.5 text-[9px] rounded-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
        link:        "text-[9px] text-[var(--color-accent)] underline-offset-4 hover:underline px-0",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
