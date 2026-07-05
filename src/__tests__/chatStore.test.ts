import { describe, it, expect, beforeEach } from "vitest";
import { useChatStore } from "@/stores/chatStore";
import type { MessageData, Attachment } from "@/lib/api";

beforeEach(() => {
  useChatStore.getState().reset();
});

describe("chatStore", () => {
  it("starts with default state", () => {
    const state = useChatStore.getState();
    expect(state.activeConversationId).toBeNull();
    expect(state.messages).toEqual([]);
    expect(state.streamingContents).toEqual({});
    expect(state.streamingConversations).toEqual({});
    expect(state.connectionState).toBe("disconnected");
    expect(state.pendingAttachments).toEqual([]);
  });

  it("sets active conversation", () => {
    useChatStore.getState().setActiveConversation("conv-1");
    expect(useChatStore.getState().activeConversationId).toBe("conv-1");
  });

  it("sets messages", () => {
    const msgs: MessageData[] = [
      {
        id: "1",
        conversation_id: "conv-1",
        role: "user",
        content: "Hello",
        attachments: [],
        created_at: "2024-01-01",
      },
    ];
    useChatStore.getState().setMessages(msgs);
    expect(useChatStore.getState().messages).toEqual(msgs);
  });

  it("adds a message", () => {
    const msg: MessageData = {
      id: "1",
      conversation_id: "conv-1",
      role: "user",
      content: "Hello",
      attachments: [],
      created_at: "2024-01-01",
    };
    useChatStore.getState().addMessage(msg);
    expect(useChatStore.getState().messages).toHaveLength(1);
    expect(useChatStore.getState().messages[0].content).toBe("Hello");
  });

  it("appends tokens per conversation", () => {
    useChatStore.getState().appendToken("conv-a", "Hello ");
    useChatStore.getState().appendToken("conv-a", "world");
    useChatStore.getState().appendToken("conv-b", "Second");
    expect(useChatStore.getState().streamingContents["conv-a"]).toBe("Hello world");
    expect(useChatStore.getState().streamingContents["conv-b"]).toBe("Second");
    expect(useChatStore.getState().streamingContents["conv-nonexistent"]).toBeUndefined();
  });

  it("sets streaming state per conversation", () => {
    useChatStore.getState().setIsStreaming("conv-a", true);
    useChatStore.getState().setIsStreaming("conv-b", true);
    expect(useChatStore.getState().streamingConversations["conv-a"]).toBe(true);
    useChatStore.getState().setIsStreaming("conv-a", false);
    expect(useChatStore.getState().streamingConversations["conv-a"]).toBe(false);
    expect(useChatStore.getState().streamingConversations["conv-b"]).toBe(true);
  });

  it("sets and clears streaming content per conversation", () => {
    useChatStore.getState().setStreamingContent("conv-a", "partial response");
    expect(useChatStore.getState().streamingContents["conv-a"]).toBe("partial response");
    useChatStore.getState().setStreamingContent("conv-a", "");
    expect(useChatStore.getState().streamingContents["conv-a"]).toBe("");
  });

  it("sets connection state", () => {
    useChatStore.getState().setConnectionState("connected");
    expect(useChatStore.getState().connectionState).toBe("connected");
    expect(useChatStore.getState().connectionError).toBeNull();
  });

  it("sets connection error", () => {
    useChatStore.getState().setConnectionError("LM Studio unavailable");
    expect(useChatStore.getState().connectionState).toBe("error");
    expect(useChatStore.getState().connectionError).toBe("LM Studio unavailable");
  });

  it("manages pending attachments", () => {
    const att: Attachment = {
      id: "att-1",
      filename: "test.pdf",
      mime_type: "application/pdf",
      size: 100,
      preview_text: "test content",
    };
    useChatStore.getState().addPendingAttachment(att);
    expect(useChatStore.getState().pendingAttachments).toHaveLength(1);

    useChatStore.getState().removePendingAttachment("att-1");
    expect(useChatStore.getState().pendingAttachments).toHaveLength(0);
  });

  it("resets state", () => {
    useChatStore.getState().setActiveConversation("conv-1");
    useChatStore.getState().setIsStreaming("conv-1", true);
    useChatStore.getState().reset();
    expect(useChatStore.getState().activeConversationId).toBeNull();
    expect(useChatStore.getState().streamingConversations).toEqual({});
    expect(useChatStore.getState().streamingContents).toEqual({});
  });
});
