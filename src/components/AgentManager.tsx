import { useState } from "react";
import { motion } from "framer-motion";
import { Bot, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const lunaEase: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

interface Agent {
  id: string;
  name: string;
  description: string;
  status: "Running" | "Idle" | "Error";
  lastActive: string;
}

const initialAgents: Agent[] = [
  {
    id: "1",
    name: "Code Assistant",
    description: "Helps with code review, generation, and debugging",
    status: "Running",
    lastActive: "Just now",
  },
  {
    id: "2",
    name: "Data Analyzer",
    description: "Processes and analyzes datasets",
    status: "Running",
    lastActive: "2m ago",
  },
  {
    id: "3",
    name: "Web Scraper",
    description: "Extracts and organizes web content",
    status: "Idle",
    lastActive: "1h ago",
  },
];

const statusVariant: Record<string, "success" | "default" | "danger"> = {
  Running: "success",
  Idle: "default",
  Error: "danger",
};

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

export function AgentManager() {
  const [agents] = useState<Agent[]>(initialAgents);

  if (agents.length === 0) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
          className="flex flex-col items-center gap-4 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center">
            <Bot className="w-8 h-8 text-muted" strokeWidth={1.75} />
          </div>
          <h2 className="text-heading-3 text-foreground font-semibold">No agents yet</h2>
          <p className="text-small text-muted max-w-xs">
            Create your first agent to automate tasks and enhance your workflow.
          </p>
          <Button className="rounded-full bg-primary hover:bg-primary/90 mt-2">
            <Plus className="w-4 h-4 mr-1" strokeWidth={1.75} />
            Create Agent
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-heading-2 text-foreground font-bold">Agents</h1>
          <p className="text-small text-muted mt-1">Manage your AI agents</p>
        </div>
        <Button className="rounded-full bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-1" strokeWidth={1.75} />
          New Agent
        </Button>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {agents.map((agent) => (
          <motion.div
            key={agent.id}
            variants={cardVariants}
            className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary" strokeWidth={1.75} />
                </div>
                <h3 className="text-small font-semibold text-foreground">{agent.name}</h3>
              </div>
              <Badge variant={statusVariant[agent.status]}>{agent.status}</Badge>
            </div>
            <p className="text-small text-muted flex-1">{agent.description}</p>
            <p className="text-caption text-muted">Last active: {agent.lastActive}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
