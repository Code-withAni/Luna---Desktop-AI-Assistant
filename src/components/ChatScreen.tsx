import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useChatStore } from "@/stores/chatStore";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import { createConversation, getConversation } from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { ChatInput } from "@/components/ChatInput";
import { ConnectionStatus } from "@/components/ConnectionStatus";
import { MemoriesView } from "@/components/MemoriesView";
import { RemindersView } from "@/components/RemindersView";
import type { UserSettings } from "@/lib/api";

interface ChatScreenProps {
  settings: UserSettings | null;
}

export function ChatScreen({ settings }: ChatScreenProps) {
  const [view, setView] = useState<"chat" | "memories" | "reminders">("chat");
  const {
    activeConversationId,
    setActiveConversation,
    setMessages,
    connectionState,
    pendingAction,
  } = useChatStore();
  const { sendMessage, sendConfirm } = useChatWebSocket();

  const { data: conversationData } = useQuery({
    queryKey: ["conversation", activeConversationId],
    queryFn: () => getConversation(activeConversationId!),
    enabled: !!activeConversationId,
  });

  useEffect(() => {
    if (conversationData) {
      setMessages(conversationData.messages);
    }
  }, [conversationData, setMessages]);

  const handleNewChat = useCallback(async () => {
    try {
      const conv = await createConversation();
      setActiveConversation(conv.id);
      setMessages([]);
      setView("chat");
    } catch {
      console.error("Failed to create conversation");
    }
  }, [setActiveConversation, setMessages]);

  const isDisabled = connectionState !== "connected" || !activeConversationId;

  const handleApproveAction = useCallback(() => {
    if (pendingAction) {
      sendConfirm(pendingAction.actionId, true);
      useChatStore.getState().clearPendingAction();
    }
  }, [pendingAction, sendConfirm]);

  const handleDenyAction = useCallback(() => {
    if (pendingAction) {
      sendConfirm(pendingAction.actionId, false);
    }
  }, [pendingAction, sendConfirm]);

  if (view === "memories") {
    return <MemoriesView onBack={() => setView("chat")} />;
  }

  if (view === "reminders") {
    return <RemindersView onBack={() => setView("chat")} />;
  }

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <Sidebar onNewChat={handleNewChat} onMemories={() => setView("memories")} onReminders={() => setView("reminders")} />

      <div className="flex-1 flex flex-col relative">
        <ConnectionStatus />

        <ChatArea
          assistantName={settings?.assistant_name ?? "Luna"}
          userName={settings?.user_name ?? "User"}
          hasConversations={false}
          pendingAction={pendingAction}
          onApproveAction={handleApproveAction}
          onDenyAction={handleDenyAction}
        />

        <ChatInput onSend={sendMessage} disabled={isDisabled} />
      </div>
    </div>
  );
}
