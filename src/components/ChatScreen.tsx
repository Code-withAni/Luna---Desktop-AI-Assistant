import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useChatStore } from "@/stores/chatStore";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import { getConversation } from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { ChatInput } from "@/components/ChatInput";
import { ConnectionStatus } from "@/components/ConnectionStatus";
import { MemoriesView } from "@/components/MemoriesView";
import type { UserSettings } from "@/lib/api";

interface ChatScreenProps {
  settings: UserSettings;
}

export function ChatScreen({ settings }: ChatScreenProps) {
  const [view, setView] = useState<"chat" | "memories">("chat");
  const {
    activeConversationId,
    setActiveConversation,
    setMessages,
    connectionState,
  } = useChatStore();
  const { sendMessage } = useChatWebSocket();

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

  const handleNewChat = (id: string) => {
    setActiveConversation(id);
    setMessages([]);
    setView("chat");
  };

  const isDisabled = connectionState !== "connected" || !activeConversationId;

  if (view === "memories") {
    return <MemoriesView onBack={() => setView("chat")} />;
  }

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <Sidebar onNewChat={handleNewChat} onMemories={() => setView("memories")} />

      <div className="flex-1 flex flex-col relative">
        <ConnectionStatus />

        <ChatArea
          assistantName={settings.assistant_name}
          userName={settings.user_name}
          hasConversations={false}
        />

        <ChatInput onSend={sendMessage} disabled={isDisabled} />
      </div>
    </div>
  );
}
