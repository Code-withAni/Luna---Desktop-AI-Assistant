import { create } from "zustand";
import type { MessageData, Attachment } from "@/lib/api";

export type ConnectionState = "disconnected" | "connecting" | "connected" | "error";

export interface PendingAction {
  actionId: string;
  actionType: string;
  description: string;
  params: Record<string, unknown>;
}

interface ChatState {
  activeConversationId: string | null;
  messages: MessageData[];
  streamingContents: Record<string, string>;
  streamingConversations: Record<string, boolean>;
  connectionState: ConnectionState;
  connectionError: string | null;
  pendingAttachments: Attachment[];
  pendingAction: PendingAction | null;

  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: MessageData[]) => void;
  addMessage: (message: MessageData) => void;
  appendToken: (convId: string, token: string) => void;
  setStreamingContent: (convId: string, content: string) => void;
  setIsStreaming: (convId: string, streaming: boolean) => void;
  setConnectionState: (state: ConnectionState) => void;
  setConnectionError: (error: string | null) => void;
  addPendingAttachment: (att: Attachment) => void;
  removePendingAttachment: (id: string) => void;
  clearPendingAttachments: () => void;
  setPendingAction: (action: PendingAction | null) => void;
  clearPendingAction: () => void;
  reset: () => void;
}

const initialState = {
  activeConversationId: null,
  messages: [],
  streamingContents: {} as Record<string, string>,
  streamingConversations: {} as Record<string, boolean>,
  connectionState: "disconnected" as ConnectionState,
  connectionError: null,
  pendingAttachments: [],
  pendingAction: null as PendingAction | null,
};

export const useChatStore = create<ChatState>((set) => ({
  ...initialState,

  setActiveConversation: (id) => set({ activeConversationId: id }),

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  appendToken: (convId, token) =>
    set((state) => ({
      streamingContents: {
        ...state.streamingContents,
        [convId]: (state.streamingContents[convId] || "") + token,
      },
    })),

  setStreamingContent: (convId, content) =>
    set((state) => ({
      streamingContents: { ...state.streamingContents, [convId]: content },
    })),

  setIsStreaming: (convId, streaming) =>
    set((state) => ({
      streamingConversations: { ...state.streamingConversations, [convId]: streaming },
    })),

  setConnectionState: (state) =>
    set({ connectionState: state, connectionError: state === "error" ? "Connection failed" : null }),

  setConnectionError: (error) => set({ connectionError: error, connectionState: "error" }),

  addPendingAttachment: (att) =>
    set((state) => ({ pendingAttachments: [...state.pendingAttachments, att] })),

  removePendingAttachment: (id) =>
    set((state) => ({
      pendingAttachments: state.pendingAttachments.filter((a) => a.id !== id),
    })),

  clearPendingAttachments: () => set({ pendingAttachments: [] }),

  setPendingAction: (action) => set({ pendingAction: action }),

  clearPendingAction: () => set({ pendingAction: null }),

  reset: () => set({
    ...initialState,
    streamingContents: {},
    streamingConversations: {},
  }),
}));
