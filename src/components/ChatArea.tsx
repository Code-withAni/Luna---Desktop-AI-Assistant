import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "@/components/MessageBubble";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmationCard } from "@/components/ConfirmationCard";
import { useChatStore } from "@/stores/chatStore";
import type { PendingAction } from "@/stores/chatStore";

interface ChatAreaProps {
  assistantName?: string;
  userName?: string;
  hasConversations?: boolean;
  pendingAction?: PendingAction | null;
  onApproveAction?: () => void;
  onDenyAction?: () => void;
}

export function ChatArea({
  assistantName = "Luna",
  userName,
  hasConversations = false,
  pendingAction,
  onApproveAction,
  onDenyAction,
}: ChatAreaProps) {
  const { messages, streamingContents, streamingConversations, activeConversationId } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentStreamingContent = activeConversationId ? streamingContents[activeConversationId] || "" : "";
  const isStreaming = activeConversationId ? !!streamingConversations[activeConversationId] : false;

  useEffect(() => {
    if (scrollRef.current) {
      const el = scrollRef.current;
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, currentStreamingContent, pendingAction]);

  if (messages.length === 0 && !pendingAction) {
    return (
      <EmptyState
        assistantName={assistantName}
        hasConversations={hasConversations}
        userName={userName}
      />
    );
  }

  return (
    <ScrollArea className="flex-1 p-4" ref={scrollRef}>
      <div className="max-w-3xl mx-auto space-y-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            assistantName={assistantName}
          />
        ))}

        {isStreaming && (
          <MessageBubble
            message={{
              id: "streaming",
              conversation_id: activeConversationId || "",
              role: "assistant",
              content: "",
              attachments: [],
              created_at: "",
            }}
            isStreaming
            streamingContent={currentStreamingContent}
            assistantName={assistantName}
          />
        )}

        {pendingAction && onApproveAction && onDenyAction && (
          <ConfirmationCard
            action={pendingAction}
            onApprove={onApproveAction}
            onDeny={onDenyAction}
          />
        )}
      </div>
    </ScrollArea>
  );
}
