import * as React from "react"
import { cn } from "@/lib/utils"

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {}

const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full bg-surface px-2 py-0.5 text-caption text-muted",
        className,
      )}
      {...props}
    />
  ),
)
Chip.displayName = "Chip"

export { Chip }
