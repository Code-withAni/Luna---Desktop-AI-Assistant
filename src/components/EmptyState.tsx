import { motion } from "framer-motion";
import { MessageSquare, Sparkles } from "lucide-react";

interface EmptyStateProps {
  assistantName?: string;
  hasConversations?: boolean;
  userName?: string;
}

export function EmptyState({
  assistantName = "Luna",
  hasConversations = false,
  userName,
}: EmptyStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="text-center max-w-md"
      >
        <div className="flex justify-center mb-6">
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-primary/20"
            />
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-2">
          {userName ? `Hello, ${userName}` : `Welcome to ${assistantName}`}
        </h2>
        <p className="text-muted-foreground mb-6">
          {hasConversations
            ? "Select a conversation or start a new chat."
            : "Start a new conversation. I'm here to help with anything you need."}
        </p>

        {!hasConversations && (
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Click "New Chat" to begin</span>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
