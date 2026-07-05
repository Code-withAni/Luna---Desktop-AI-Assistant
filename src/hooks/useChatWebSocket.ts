import { useEffect, useRef } from "react";
import { ChatWebSocket, type WsErrorCode } from "@/lib/websocket";
import { useChatStore } from "@/stores/chatStore";
import { useQueryClient } from "@tanstack/react-query";
import type { MessageData } from "@/lib/api";

export function useChatWebSocket() {
  const wsRef = useRef<ChatWebSocket | null>(null);
  const streamingConvIdRef = useRef<string | null>(null);
  const {
    setConnectionState,
    setConnectionError,
    setIsStreaming,
    appendToken,
    setStreamingContent,
    addMessage,
    clearPendingAttachments,
  } = useChatStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    const ws = new ChatWebSocket({
      onConnectionChange: (connected) => {
        setConnectionState(connected ? "connected" : "connecting");
      },
      onToken: (token, convId) => {
        const id = convId || streamingConvIdRef.current;
        if (id) appendToken(id, token);
      },
      onDone: (convId, msgId) => {
        setIsStreaming(convId, false);
        const activeId = useChatStore.getState().activeConversationId;
        if (convId === activeId) {
          const fullContent = useChatStore.getState().streamingContents[convId] || "";
          const assistantMsg: MessageData = {
            id: msgId,
            conversation_id: convId,
            role: "assistant",
            content: fullContent,
            attachments: [],
            created_at: new Date().toISOString(),
          };
          addMessage(assistantMsg);
        }
        setStreamingContent(convId, "");
        if (streamingConvIdRef.current === convId) {
          streamingConvIdRef.current = null;
        }
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        queryClient.invalidateQueries({ queryKey: ["conversation", convId] });
      },
      onError: (code: WsErrorCode, message: string) => {
        const convId = streamingConvIdRef.current;
        if (convId) {
          setIsStreaming(convId, false);
          setStreamingContent(convId, "");
        }
        if (code === "lm_studio_unavailable") {
          setConnectionError(
            "LM Studio is not available. Please ensure it is running on http://localhost:1234",
          );
        } else if (code === "model_not_found") {
          setConnectionError(
            "Model not found. Make sure 'qwen3-4b-instruct-2507' is loaded in LM Studio",
          );
        } else {
          setConnectionError(message);
        }
      },
    });

    ws.connect();
    wsRef.current = ws;

    return () => {
      ws.disconnect();
      wsRef.current = null;
    };
  }, []);

  const sendMessage = (content: string) => {
    const ws = wsRef.current;
    const convId = useChatStore.getState().activeConversationId;
    const attachments = useChatStore.getState().pendingAttachments;

    if (!ws || !convId) return;

    const success = ws.send({
      type: "message",
      conversation_id: convId,
      content,
      attachments,
    });

    if (success) {
      streamingConvIdRef.current = convId;
      const userMsg: MessageData = {
        id: crypto.randomUUID(),
        conversation_id: convId,
        role: "user",
        content,
        attachments: [...attachments],
        created_at: new Date().toISOString(),
      };
      addMessage(userMsg);
      clearPendingAttachments();
      setIsStreaming(convId, true);
      setStreamingContent(convId, "");
    }
  };

  return { sendMessage };
}
