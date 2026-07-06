import * as React from "react"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  segments: { label: string; href?: string; onClick?: () => void }[]
  separator?: React.ReactNode
}

const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, segments, separator, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        className={cn("flex items-center gap-1 text-small", className)}
        aria-label="Breadcrumb"
        {...props}
      >
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1

          return (
            <React.Fragment key={index}>
              {index > 0 && (
                <span className="text-muted">
                  {separator ?? (
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </span>
              )}
              {isLast ? (
                <span className="text-foreground font-medium">
                  {segment.label}
                </span>
              ) : segment.href ? (
                <a
                  href={segment.href}
                  className="text-muted transition-colors hover:text-foreground"
                >
                  {segment.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={segment.onClick}
                  className="text-muted transition-colors hover:text-foreground"
                >
                  {segment.label}
                </button>
              )}
            </React.Fragment>
          )
        })}
      </nav>
    )
  },
)
Breadcrumb.displayName = "Breadcrumb"

export { Breadcrumb }
