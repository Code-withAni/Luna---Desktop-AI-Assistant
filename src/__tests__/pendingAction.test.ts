import { describe, it, expect, beforeEach } from "vitest";
import { useChatStore } from "@/stores/chatStore";

describe("pendingAction state", () => {
  beforeEach(() => {
    useChatStore.getState().reset();
  });

  it("starts with no pending action", () => {
    const state = useChatStore.getState();
    expect(state.pendingAction).toBeNull();
  });

  it("setPendingAction sets the pending action", () => {
    const action = {
      actionId: "action-1",
      actionType: "create_note",
      description: "Create a test note",
      params: { title: "test", content: "hello" },
    };
    useChatStore.getState().setPendingAction(action);
    expect(useChatStore.getState().pendingAction).toEqual(action);
  });

  it("clearPendingAction clears the pending action", () => {
    useChatStore.getState().setPendingAction({
      actionId: "action-1",
      actionType: "create_note",
      description: "test",
      params: {},
    });
    useChatStore.getState().clearPendingAction();
    expect(useChatStore.getState().pendingAction).toBeNull();
  });

  it("setPendingAction overwrites existing pending action", () => {
    useChatStore.getState().setPendingAction({
      actionId: "action-1",
      actionType: "create_note",
      description: "first",
      params: {},
    });
    useChatStore.getState().setPendingAction({
      actionId: "action-2",
      actionType: "search_files",
      description: "second",
      params: {},
    });
    expect(useChatStore.getState().pendingAction?.actionId).toBe("action-2");
  });

  it("reset clears the pending action", () => {
    useChatStore.getState().setPendingAction({
      actionId: "action-1",
      actionType: "create_note",
      description: "test",
      params: {},
    });
    useChatStore.getState().reset();
    expect(useChatStore.getState().pendingAction).toBeNull();
  });
});
