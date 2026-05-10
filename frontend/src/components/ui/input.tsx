import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // underline-style input — no box, just a bottom border
        "w-full min-w-0 bg-transparent px-0 py-2.5",
        "text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50",
        "border-0 border-b border-[var(--color-border)] rounded-none outline-none",
        "transition-colors duration-200",
        "focus:border-[var(--color-accent)]",
        "disabled:pointer-events-none disabled:opacity-40 disabled:cursor-not-allowed",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--color-text)]",
        "aria-invalid:border-red-500/60",
        className
      )}
      {...props}
    />
  )
}

export { Input }
