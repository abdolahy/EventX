import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "w-full min-w-0 bg-transparent px-0 py-2.5",
        "text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50",
        "border-0 border-b border-[var(--color-border)] rounded-none outline-none resize-none",
        "transition-colors duration-200",
        "focus:border-[var(--color-accent)]",
        "disabled:pointer-events-none disabled:opacity-40",
        "aria-invalid:border-red-500/60",
        "min-h-[80px]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
