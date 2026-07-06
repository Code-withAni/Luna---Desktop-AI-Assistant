import * as React from "react"
import { cn } from "@/lib/utils"

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name?: string
  src?: string
  size?: number
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, name, src, size = 32, ...props }, ref) => {
    const style = {
      width: size,
      height: size,
      ...props.style,
    } as React.CSSProperties

    if (src) {
      return (
        <div
          ref={ref}
          className={cn("overflow-hidden rounded-full bg-surface", className)}
          style={style}
          {...props}
        >
          <img
            src={src}
            alt={name ?? ""}
            className="h-full w-full object-cover"
          />
        </div>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-full bg-surface text-foreground font-medium",
          className,
        )}
        style={style}
        {...props}
      >
        {name ? (
          <span className="text-caption leading-none">{getInitials(name)}</span>
        ) : null}
      </div>
    )
  },
)
Avatar.displayName = "Avatar"

export { Avatar }
