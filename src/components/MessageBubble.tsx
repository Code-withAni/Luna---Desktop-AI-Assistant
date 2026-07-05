import { motion } from "framer-motion";
import { User, Bot } from "lucide-react";
import type { MessageData } from "@/lib/api";
import { AttachmentChips } from "@/components/AttachmentChips";

interface MessageBubbleProps {
  message: MessageData;
  isStreaming?: boolean;
  streamingContent?: string;
  assistantName?: string;
}

export function MessageBubble({
  message,
  isStreaming,
  streamingContent,
  assistantName = "Luna",
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const displayContent = isStreaming ? streamingContent || "" : message.content;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div className={`flex flex-col max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        <span className="text-xs text-muted-foreground mb-1">
          {isUser ? "You" : assistantName}
        </span>

        <div
          className={`rounded-2xl px-4 py-2.5 ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-muted rounded-tl-sm"
          }`}
        >
          {message.attachments && message.attachments.length > 0 && (
            <div className="mb-2">
              <AttachmentChips attachments={message.attachments} />
            </div>
          )}

          {displayContent ? (
            <p className="text-sm whitespace-pre-wrap break-words">{displayContent}</p>
          ) : isStreaming ? (
            <span className="inline-flex gap-1">
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
