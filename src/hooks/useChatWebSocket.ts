import { useEffect, useRef, useCallback } from "react";
import { ChatWebSocket, type WsErrorCode } from "@/lib/websocket";
import { useChatStore } from "@/stores/chatStore";
import { useQueryClient } from "@tanstack/react-query";
import type { MessageData } from "@/lib/api";

export function useChatWebSocket() {
  const wsRef = useRef<ChatWebSocket | null>(null);
  const streamingConvIdRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const ws = new ChatWebSocket({
      onConnectionChange: (connected) => {
        useChatStore.getState().setConnectionState(connected ? "connected" : "connecting");
      },
      onToken: (token, convId) => {
        const id = convId || streamingConvIdRef.current;
        if (id) useChatStore.getState().appendToken(id, token);
      },
      onDone: (convId, msgId) => {
        useChatStore.getState().setIsStreaming(convId, false);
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
          useChatStore.getState().addMessage(assistantMsg);
        }
        useChatStore.getState().setStreamingContent(convId, "");
        if (streamingConvIdRef.current === convId) {
          streamingConvIdRef.current = null;
        }
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        queryClient.invalidateQueries({ queryKey: ["conversation", convId] });
        queryClient.invalidateQueries({ queryKey: ["reminders"] });
      },
      onError: (code: WsErrorCode, message: string) => {
        const convId = streamingConvIdRef.current;
        if (convId) {
          useChatStore.getState().setIsStreaming(convId, false);
          useChatStore.getState().setStreamingContent(convId, "");
        }
        if (code === "lm_studio_unavailable") {
          useChatStore.getState().setConnectionError(
            "LM Studio is not available. Please ensure it is running on http://localhost:1234",
          );
        } else if (code === "model_not_found") {
          useChatStore.getState().setConnectionError(
            "Model not found. Make sure 'qwen3-4b-instruct-2507' is loaded in LM Studio",
          );
        } else {
          useChatStore.getState().setConnectionError(message);
        }
      },
      onActionProposed: (actionId, actionType, description, params) => {
        useChatStore.getState().setPendingAction({ actionId, actionType, description, params });
      },
      onActionResult: (_actionId, actionType, _success, message, _data) => {
        const activeId = useChatStore.getState().activeConversationId;
        if (activeId) {
          const resultMsg: MessageData = {
            id: crypto.randomUUID(),
            conversation_id: activeId,
            role: "assistant",
            content: message,
            attachments: [],
            created_at: new Date().toISOString(),
          };
          useChatStore.getState().addMessage(resultMsg);
        }
        useChatStore.getState().clearPendingAction();
        if (actionType === "create_reminder") {
          queryClient.invalidateQueries({ queryKey: ["reminders"] });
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

  const sendMessage = useCallback((content: string) => {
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
      useChatStore.getState().addMessage(userMsg);
      useChatStore.getState().clearPendingAttachments();
      useChatStore.getState().setIsStreaming(convId, true);
      useChatStore.getState().setStreamingContent(convId, "");
    }
  }, []);

  const sendConfirm = useCallback((actionId: string, approved: boolean) => {
    wsRef.current?.send({ type: "action_confirm", action_id: actionId, approved });
    if (!approved) {
      useChatStore.getState().clearPendingAction();
    }
  }, []);

  return { sendMessage, sendConfirm };
}
