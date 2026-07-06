import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, MessageSquare, Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/stores/appStore";

interface ChatItem {
  id: string;
  title: string;
  date: Date;
  messageCount: number;
}

function groupChats(chats: ChatItem[]) {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(now);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const groups: Record<string, { label: string; chats: ChatItem[] }> = {
    today: { label: "Today", chats: [] },
    yesterday: { label: "Yesterday", chats: [] },
    last7: { label: "Last 7 days", chats: [] },
    older: { label: "Older", chats: [] },
  };

  for (const chat of chats) {
    const chatDate = new Date(chat.date);
    if (chatDate.toDateString() === now.toDateString()) {
      groups.today.chats.push(chat);
    } else if (chatDate.toDateString() === yesterday.toDateString()) {
      groups.yesterday.chats.push(chat);
    } else if (chatDate > lastWeek) {
      groups.last7.chats.push(chat);
    } else {
      groups.older.chats.push(chat);
    }
  }

  return Object.values(groups).filter((g) => g.chats.length > 0);
}

const initialChats: ChatItem[] = [
  { id: "1", title: "How do I implement authentication in React?", date: new Date(), messageCount: 8 },
  { id: "2", title: "Can you review this pull request?", date: new Date(), messageCount: 5 },
  { id: "3", title: "What's the best way to structure a Node.js backend?", date: new Date(Date.now() - 86400000), messageCount: 12 },
  { id: "4", title: "Help me debug this Python script", date: new Date(Date.now() - 86400000), messageCount: 3 },
  { id: "5", title: "Explain machine learning fundamentals", date: new Date(Date.now() - 86400000 * 3), messageCount: 15 },
  { id: "6", title: "Write a SQL query for user analytics", date: new Date(Date.now() - 86400000 * 10), messageCount: 7 },
];

export function ChatHistory() {
  const [search, setSearch] = useState("");
  const setView = useAppStore((s) => s.setView);

  const filtered = initialChats.filter((chat) =>
    chat.title.toLowerCase().includes(search.toLowerCase()),
  );
  const groups = groupChats(filtered);

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-heading-2 text-foreground font-bold">History</h1>
        <p className="text-small text-muted mt-1">Browse your past conversations</p>
      </div>

      <div className="mb-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" strokeWidth={1.75} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="pl-9 bg-surface border-border"
          />
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Clock className="w-12 h-12 text-muted mb-3" strokeWidth={1.75} />
          <p className="text-body text-muted">No conversations found</p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <motion.div
              key={group.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <h3 className="text-small font-semibold text-muted mb-2">{group.label}</h3>
              <div className="space-y-1">
                {group.chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setView("chat")}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface transition-colors text-left"
                  >
                    <MessageSquare className="w-4 h-4 text-muted shrink-0" strokeWidth={1.75} />
                    <div className="flex-1 min-w-0">
                      <p className="text-small text-foreground truncate">{chat.title}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-caption text-muted">{chat.messageCount} msgs</span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
