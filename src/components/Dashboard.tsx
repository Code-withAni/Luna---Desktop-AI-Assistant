import { motion } from "framer-motion";
import {
  MessageSquare,
  Clock,
  Bot,
  FolderKanban,
  Cpu,
  Sparkles,
  Plus,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/appStore";

const lunaEase: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: lunaEase } },
};

const statCards = [
  {
    title: "Today's Summary",
    icon: MessageSquare,
    items: [
      { label: "Conversations", value: "3" },
      { label: "Messages", value: "12" },
      { label: "Active Agents", value: "2" },
    ],
  },
  {
    title: "Recent Chats",
    icon: Clock,
    items: [
      { label: "Project planning discussion", time: "2m ago" },
      { label: "Code review feedback", time: "15m ago" },
      { label: "Research notes", time: "1h ago" },
    ],
  },
  {
    title: "Running Agents",
    icon: Bot,
    items: [
      { label: "Code Assistant", status: "Running" as const },
      { label: "Data Analyzer", status: "Running" as const },
      { label: "Web Scraper", status: "Idle" as const },
    ],
  },
  {
    title: "Projects",
    icon: FolderKanban,
    items: [
      { label: "Luna App", progress: 65 },
      { label: "Data Pipeline", progress: 30 },
      { label: "Website Redesign", progress: 85 },
    ],
  },
];

const systemStats = [
  { label: "CPU", value: 32 },
  { label: "GPU", value: 58 },
  { label: "Memory", value: 45 },
];

export function Dashboard() {
  const setView = useAppStore((s) => s.setView);

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-heading-2 text-foreground font-bold">Dashboard</h1>
        <p className="text-small text-muted mt-1">Overview of your workspace</p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {statCards.map((card) => (
          <motion.div
            key={card.title}
            variants={cardVariants}
            className="bg-surface border border-border rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <card.icon className="w-4 h-4 text-primary" strokeWidth={1.75} />
              <h3 className="text-small font-semibold text-foreground">{card.title}</h3>
            </div>
            <div className="space-y-2">
              {"status" in card.items[0] ? (
                (card.items as Array<{ label: string; status: "Running" | "Idle" }>).map(
                  (item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-small text-foreground">{item.label}</span>
                      <Badge
                        variant={
                          item.status === "Running" ? "success" : "default"
                        }
                      >
                        {item.status}
                      </Badge>
                    </div>
                  ),
                )
              ) : "progress" in card.items[0] ? (
                (card.items as Array<{ label: string; progress: number }>).map(
                  (item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-small text-foreground">{item.label}</span>
                        <span className="text-caption text-muted">{item.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-surface rounded-full overflow-hidden border border-border">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  ),
                )
              ) : "time" in card.items[0] ? (
                (card.items as Array<{ label: string; time: string }>).map(
                  (item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-small text-foreground truncate pr-2">
                        {item.label}
                      </span>
                      <span className="text-caption text-muted shrink-0">{item.time}</span>
                    </div>
                  ),
                )
              ) : (
                (card.items as Array<{ label: string; value: string }>).map(
                  (item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-small text-muted">{item.label}</span>
                      <span className="text-small font-medium text-foreground">
                        {item.value}
                      </span>
                    </div>
                  ),
                )
              )}
            </div>
          </motion.div>
        ))}

        <motion.div
          variants={cardVariants}
          className="bg-surface border border-border rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-4 h-4 text-primary" strokeWidth={1.75} />
            <h3 className="text-small font-semibold text-foreground">System Stats</h3>
          </div>
          <div className="space-y-3">
            {systemStats.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-small text-foreground">{stat.label}</span>
                  <span className="text-caption text-muted">{stat.value}%</span>
                </div>
                <div className="h-5 w-full bg-surface rounded-full overflow-hidden border border-border">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${stat.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          className="bg-surface border border-border rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" strokeWidth={1.75} />
            <h3 className="text-small font-semibold text-foreground">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <Button
              onClick={() => setView("chat")}
              variant="secondary"
              className="justify-start gap-2"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              New Chat
            </Button>
            <Button
              onClick={() => setView("projects")}
              variant="secondary"
              className="justify-start gap-2"
            >
              <FolderKanban className="w-4 h-4" strokeWidth={1.75} />
              New Project
            </Button>
            <Button
              onClick={() => setView("search")}
              variant="secondary"
              className="justify-start gap-2"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
              Search
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
