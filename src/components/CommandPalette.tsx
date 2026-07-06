import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  LayoutDashboard,
  Settings,
  Bot,
  FolderKanban,
  Search,
  Plus,
  Command,
} from "lucide-react";
import { useAppStore } from "@/stores/appStore";
import { Input } from "@/components/ui/input";

interface CommandItem {
  id: string;
  group: string;
  title: string;
  description: string;
  icon: typeof MessageSquare;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette() {
  const commandPaletteOpen = useAppStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setView = useAppStore((s) => s.setView);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = [
    { id: "chat", group: "Navigation", title: "Go to Chat", description: "Open chat view", icon: MessageSquare, shortcut: "G → C", action: () => setView("chat") },
    { id: "dashboard", group: "Navigation", title: "Go to Dashboard", description: "Open dashboard view", icon: LayoutDashboard, shortcut: "G → D", action: () => setView("dashboard") },
    { id: "settings", group: "Navigation", title: "Go to Settings", description: "Open settings view", icon: Settings, shortcut: "G → S", action: () => setView("settings") },
    { id: "agents", group: "Navigation", title: "Go to Agents", description: "Open agent manager", icon: Bot, shortcut: "G → A", action: () => setView("agents") },
    { id: "projects", group: "Navigation", title: "Go to Projects", description: "Open project manager", icon: FolderKanban, shortcut: "G → P", action: () => setView("projects") },
    { id: "search", group: "Actions", title: "Search chats", description: "Search through conversations", icon: Search, shortcut: "S", action: () => setView("search") },
    { id: "new-chat", group: "Actions", title: "New Chat", description: "Start a new conversation", icon: Plus, shortcut: "N", action: () => setView("chat") },
  ];

  const filterItems = useCallback(
    (q: string) => {
      if (!q.trim()) return items;
      const lower = q.toLowerCase();
      return items.filter(
        (item) =>
          item.title.toLowerCase().includes(lower) ||
          item.description.toLowerCase().includes(lower),
      );
    },
    [items],
  );

  const filtered = filterItems(query);
  const totalItems = filtered.length;

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeSelected = useCallback(() => {
    if (selectedIndex >= 0 && selectedIndex < totalItems) {
      filtered[selectedIndex].action();
      setCommandPaletteOpen(false);
    }
  }, [selectedIndex, totalItems, filtered, setCommandPaletteOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((p) => (p < totalItems - 1 ? p + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((p) => (p > 0 ? p - 1 : totalItems - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        executeSelected();
      } else if (e.key === "Escape") {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }
    },
    [totalItems, executeSelected, setCommandPaletteOpen],
  );

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === "Escape" && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  let globalIndex = 0;

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/60"
          onClick={() => setCommandPaletteOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-elevated border border-border rounded-2xl overflow-hidden shadow-2xl"
            style={{ maxHeight: "60vh" }}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="w-4 h-4 text-muted shrink-0" strokeWidth={1.75} />
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search commands..."
                className="border-0 bg-transparent p-0 h-auto text-body focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted"
              />
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-caption text-muted bg-surface border border-border rounded-md">
                <Command className="w-3 h-3" strokeWidth={1.75} />
                K
              </kbd>
            </div>

            <div className="overflow-y-auto" style={{ maxHeight: "calc(60vh - 56px)" }}>
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-muted text-small">
                  No results found
                </div>
              ) : (
                Object.entries(grouped).map(([group, groupItems]) => (
                  <div key={group} className="px-2 py-2">
                    <p className="px-2 py-1 text-caption font-semibold text-muted uppercase tracking-wider">
                      {group}
                    </p>
                    {groupItems.map((item) => {
                      const currentIndex = globalIndex;
                      globalIndex++;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            item.action();
                            setCommandPaletteOpen(false);
                          }}
                          onMouseEnter={() => setSelectedIndex(currentIndex)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                            currentIndex === selectedIndex
                              ? "bg-primary/10 text-foreground"
                              : "text-muted hover:text-foreground hover:bg-surface"
                          }`}
                        >
                          <Icon
                            className="w-4 h-4 shrink-0"
                            strokeWidth={1.75}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-small font-medium text-foreground">
                              {item.title}
                            </p>
                            <p className="text-caption text-muted">{item.description}</p>
                          </div>
                          {item.shortcut && (
                            <kbd className="text-caption text-muted shrink-0 px-1.5 py-0.5 bg-surface border border-border rounded">
                              {item.shortcut}
                            </kbd>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
