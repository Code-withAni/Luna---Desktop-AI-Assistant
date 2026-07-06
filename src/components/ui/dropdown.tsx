import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

const DropdownContext = React.createContext<{
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
} | null>(null)

function useDropdownContext() {
  const context = React.useContext(DropdownContext)
  if (!context) {
    throw new Error("Dropdown compound components must be used within Dropdown")
  }
  return context
}

export interface DropdownProps {
  children: React.ReactNode
  className?: string
}

const Dropdown = ({ children, className }: DropdownProps) => {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={ref} className={cn("relative inline-block", className)}>
        {children}
      </div>
    </DropdownContext.Provider>
  )
}
Dropdown.displayName = "Dropdown"

export interface DropdownTriggerProps {
  children: React.ReactNode
  className?: string
  asChild?: boolean
}

const DropdownTrigger = React.forwardRef<HTMLButtonElement, DropdownTriggerProps>(
  ({ children, className, asChild = false }, ref) => {
    const { open, setOpen } = useDropdownContext()

    if (asChild) {
      return (
        <div
          className={cn("cursor-pointer", className)}
          onClick={() => setOpen(!open)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setOpen(!open) }}
        >
          {children}
        </div>
      )
    }

    return (
      <button
        ref={ref}
        className={cn("cursor-pointer", className)}
        onClick={() => setOpen(!open)}
        type="button"
      >
        {children}
      </button>
    )
  },
)
DropdownTrigger.displayName = "DropdownTrigger"

export interface DropdownMenuProps {
  children: React.ReactNode
  className?: string
  align?: "start" | "end"
}

const DropdownMenu = ({ children, className, align = "start" }: DropdownMenuProps) => {
  const { open } = useDropdownContext()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn(
            "absolute z-50 mt-1 min-w-[160px] border border-border bg-elevated p-1 shadow-lg",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
          style={{ borderRadius: "var(--radius-input)" }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
DropdownMenu.displayName = "DropdownMenu"

export interface DropdownItemProps extends React.HTMLAttributes<HTMLDivElement> {
  inset?: boolean
}

const DropdownItem = React.forwardRef<HTMLDivElement, DropdownItemProps>(
  ({ className, inset, ...props }, ref) => {
    const { setOpen } = useDropdownContext()

    return (
      <div
        ref={ref}
        className={cn(
          "cursor-pointer rounded-[6px] px-3 py-2 text-small text-muted transition-colors hover:bg-sidebar-accent hover:text-foreground",
          inset && "pl-8",
          className,
        )}
        role="menuitem"
        tabIndex={-1}
        onClick={(e) => {
          setOpen(false)
          props.onClick?.(e)
        }}
        {...props}
      />
    )
  },
)
DropdownItem.displayName = "DropdownItem"

export { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem }
