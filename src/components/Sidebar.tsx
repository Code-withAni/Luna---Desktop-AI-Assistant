import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  MessageSquare,
  LayoutDashboard,
  FolderKanban,
  Clock,
  Search,
  Settings,
  Cpu,
  FolderOpen,
  Info,
  Plus,
  Brain,
  Bell,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/appStore";
import type { View } from "@/stores/appStore";

interface NavItem {
  id: string;
  label: string;
  icon: typeof Bot;
}

const topNavItems: NavItem[] = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "agents", label: "Agents", icon: Bot },
  { id: "memories", label: "Memories", icon: Brain },
  { id: "reminders", label: "Reminders", icon: Bell },
  { id: "history", label: "History", icon: Clock },
  { id: "search", label: "Search", icon: Search },
];

const bottomNavItems: NavItem[] = [
  { id: "settings", label: "Settings", icon: Settings },
  { id: "models", label: "Models", icon: Cpu },
  { id: "files", label: "Files", icon: FolderOpen },
  { id: "about", label: "About", icon: Info },
];

const MIN_WIDTH = 64;
const MAX_WIDTH = 400;
const ICON_BREAKPOINT = 80;

interface SidebarProps {
  onNewChat?: () => void;
  onMemories?: () => void;
  onReminders?: () => void;
}

export function Sidebar({ onNewChat, onMemories, onReminders }: SidebarProps) {
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const sidebarWidth = useAppStore((s) => s.sidebarWidth);
  const setSidebarWidth = useAppStore((s) => s.setSidebarWidth);

  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);

  const isIconOnly = sidebarWidth <= ICON_BREAKPOINT;

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, e.clientX));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, setSidebarWidth]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "b" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleSidebar();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  if (!sidebarOpen) return null;

  return (
    <motion.aside
      animate={{ width: sidebarWidth }}
      transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
      className="relative flex h-screen flex-col border-r bg-sidebar-background overflow-hidden select-none"
      style={{ borderColor: "var(--color-sidebar-border)" }}
    >
      <div className="flex shrink-0 items-center gap-3 px-4 pt-4 pb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Bot size={18} strokeWidth={1.75} />
        </div>
        {!isIconOnly && (
          <span className="text-body font-semibold tracking-tight text-foreground">
            Luna
          </span>
        )}
      </div>

      {!isIconOnly && (
        <div className="px-3 pb-3">
          <button
            onClick={() => {
              if (onNewChat) {
                onNewChat();
              } else {
                setView("chat");
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-sidebar-primary px-4 py-2 text-small font-medium text-sidebar-primary-foreground transition-colors hover:bg-sidebar-primary/90"
          >
            <Plus size={16} strokeWidth={2} />
            New Chat
          </button>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {topNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === "memories" && onMemories) {
                  onMemories();
                } else if (item.id === "reminders" && onReminders) {
                  onReminders();
                } else if (item.id === "chat" && onNewChat && view !== "chat") {
                  onNewChat();
                } else if (item.id !== "memories" && item.id !== "reminders") {
                  setView(item.id as View);
                }
              }}
              title={isIconOnly ? item.label : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-small transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className={cn(
                  "shrink-0",
                  isActive ? "text-sidebar-primary" : "text-sidebar-foreground"
                )}
              />
              {!isIconOnly && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0 border-t px-3 py-2"
        style={{ borderColor: "var(--color-sidebar-border)" }}
      >
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as View)}
              title={isIconOnly ? item.label : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-small transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className={cn(
                  "shrink-0",
                  isActive ? "text-sidebar-primary" : "text-sidebar-foreground"
                )}
              />
              {!isIconOnly && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      {!isIconOnly && (
        <div className="flex shrink-0 items-center gap-3 border-t px-4 py-3"
          style={{ borderColor: "var(--color-sidebar-border)" }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent text-small font-medium text-sidebar-accent-foreground">
            U
          </div>
          <div className="flex flex-col">
            <span className="text-small font-medium text-foreground">User</span>
            <span className="text-caption text-sidebar-foreground">Online</span>
          </div>
        </div>
      )}

      <div
        ref={dragRef}
        onMouseDown={handleMouseDown}
        className="absolute right-0 top-0 z-10 h-full w-1 cursor-col-resize hover:bg-sidebar-primary/50 transition-colors"
        style={{
          backgroundColor: isDragging
            ? "var(--color-sidebar-primary)"
            : "transparent",
        }}
      />
    </motion.aside>
  );
}
