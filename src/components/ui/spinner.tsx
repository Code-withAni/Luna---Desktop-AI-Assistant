import * as React from "react"
import { cn } from "@/lib/utils"

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "default" | "lg"
}

const sizeMap = {
  sm: "h-4 w-4 border-2",
  default: "h-5 w-5 border-2",
  lg: "h-7 w-7 border-[3px]",
}

const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "animate-spin rounded-full border-accent border-t-transparent",
        sizeMap[size],
        className,
      )}
      role="status"
      aria-label="Loading"
      {...props}
    />
  ),
)
Spinner.displayName = "Spinner"

export { Spinner }
