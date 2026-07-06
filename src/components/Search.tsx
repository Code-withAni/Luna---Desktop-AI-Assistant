import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Search as SearchIcon,
  MessageSquare,
  FolderKanban,
  FileText,
  Bot,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/stores/appStore";

interface ResultItem {
  id: string;
  type: "chat" | "project" | "file" | "agent";
  title: string;
  snippet: string;
  breadcrumb: string;
}

const mockResults: ResultItem[] = [
  { id: "1", type: "chat", title: "Authentication in React", snippet: "How do I implement authentication in React using JWT tokens?", breadcrumb: "Chats > Today" },
  { id: "2", type: "chat", title: "Code review feedback", snippet: "Can you review this pull request for the API changes?", breadcrumb: "Chats > Yesterday" },
  { id: "3", type: "project", title: "Luna App", snippet: "AI assistant desktop application with React and Tauri", breadcrumb: "Projects > Active" },
  { id: "4", type: "project", title: "Data Pipeline", snippet: "ETL pipeline for processing large datasets", breadcrumb: "Projects > Active" },
  { id: "5", type: "file", title: "appStore.ts", snippet: "Zustand store for Luna application state management", breadcrumb: "Files > src > stores" },
  { id: "6", type: "file", title: "Dashboard.tsx", snippet: "Dashboard page component with stat cards", breadcrumb: "Files > src > components" },
  { id: "7", type: "agent", title: "Code Assistant", snippet: "AI agent for code review, generation, and debugging", breadcrumb: "Agents > Running" },
  { id: "8", type: "agent", title: "Data Analyzer", snippet: "Agent that processes and visualizes data", breadcrumb: "Agents > Running" },
];

const typeIcons = {
  chat: MessageSquare,
  project: FolderKanban,
  file: FileText,
  agent: Bot,
};

export function Search() {
  const [query, setQuery] = useState("");
  const [results] = useState<ResultItem[]>(mockResults);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const setView = useAppStore((s) => s.setView);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = query
    ? results.filter(
        (r) =>
          r.title.toLowerCase().includes(query.toLowerCase()) ||
          r.snippet.toLowerCase().includes(query.toLowerCase()),
      )
    : results;

  const grouped = filtered.reduce<Record<string, ResultItem[]>>((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const flatList = Object.values(grouped).flat();
  const totalItems = flatList.length;

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
      } else if (e.key === "Enter" && selectedIndex >= 0 && selectedIndex < totalItems) {
        e.preventDefault();
        setView("chat");
      }
    },
    [totalItems, selectedIndex, setView],
  );

  const getItemIndex = (type: string, idx: number) => {
    let count = 0;
    for (const key of Object.keys(grouped)) {
      if (key === type) return count + idx;
      count += grouped[key].length;
    }
    return -1;
  };

  return (
    <div className="p-6 h-full overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <div className="relative mb-6">
          <SearchIcon
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"
            strokeWidth={1.75}
          />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search anything..."
            className="pl-12 py-3 h-12 text-body bg-surface border-border rounded-xl"
          />
        </div>
      </motion.div>

      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <SearchIcon className="w-12 h-12 text-muted mb-3" strokeWidth={1.75} />
          <p className="text-body text-muted">No results found</p>
          <p className="text-small text-muted mt-1">Try a different search term</p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([type, items]) => (
            <motion.div
              key={type}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <h3 className="text-small font-semibold text-muted mb-2 capitalize">{type}s</h3>
              <div className="space-y-1">
                {items.map((item, idx) => {
                  const globalIdx = getItemIndex(type, idx);
                  const Icon = typeIcons[item.type];
                  return (
                    <button
                      key={item.id}
                      onClick={() => setView("chat")}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left ${
                        globalIdx === selectedIndex
                          ? "bg-surface"
                          : "hover:bg-surface/50"
                      }`}
                    >
                      <Icon
                        className="w-4 h-4 shrink-0"
                        strokeWidth={1.75}
                        style={{ color: `var(--color-${item.type === "chat" || item.type === "agent" ? "primary" : item.type === "project" ? "warning" : "success"})` }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-small text-foreground font-medium">{item.title}</p>
                        <p className="text-caption text-muted truncate">{item.snippet}</p>
                      </div>
                      <span className="text-caption text-muted shrink-0">{item.breadcrumb}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
