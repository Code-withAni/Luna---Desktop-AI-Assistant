import * as React from "react"
import { cn } from "@/lib/utils"

export interface TooltipProps {
  content: string
  children: React.ReactNode
  className?: string
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  ({ content, children, className }, ref) => (
    <div ref={ref} className={cn("group relative inline-flex", className)}>
      {children}
      <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 opacity-0 transition-all duration-[var(--duration-luna)] ease-[var(--ease-luna)] group-hover:opacity-100">
        <div className="whitespace-nowrap rounded-[6px] bg-elevated px-2.5 py-1 text-caption text-foreground shadow-lg">
          {content}
        </div>
        <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-elevated" />
      </div>
    </div>
  ),
)
Tooltip.displayName = "Tooltip"

export { Tooltip }
