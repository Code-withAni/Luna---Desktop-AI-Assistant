import { X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { create } from "zustand"
import { cn } from "@/lib/utils"

type ToastType = "default" | "success" | "error"

interface Toast {
  id: string
  message: string
  type?: ToastType
}

interface ToastStore {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, "id">) => void
  removeToast: (id: string) => void
}

const useToastStore = create<ToastStore>()((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).slice(2)
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
    }, 4000)
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}))

const typeStyles: Record<ToastType, string> = {
  default: "border-border text-foreground",
  success: "border-success/30 text-success",
  error: "border-danger/30 text-danger",
}

const iconMap: Record<ToastType, string> = {
  default: "",
  success: "✓",
  error: "✕",
}

function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            className={cn(
              "flex items-center gap-3 border bg-elevated px-4 py-3 shadow-lg",
              typeStyles[toast.type ?? "default"],
            )}
            style={{ borderRadius: "var(--radius-card)" }}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
            layout
          >
            {toast.type && toast.type !== "default" && (
              <span className="text-sm font-bold">{iconMap[toast.type]}</span>
            )}
            <span className="text-small text-foreground">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-auto flex-shrink-0 opacity-50 transition-opacity hover:opacity-100"
              type="button"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function toast(message: string, type: ToastType = "default") {
  useToastStore.getState().addToast({ message, type })
}

export { ToastContainer, toast, useToastStore }
