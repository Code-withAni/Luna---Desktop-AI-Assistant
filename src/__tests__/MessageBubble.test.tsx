import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MessageBubble } from "@/components/MessageBubble";
import type { MessageData } from "@/lib/api";

// jsdom doesn't support CSS animations, but the component should still render
function makeMsg(overrides?: Partial<MessageData>): MessageData {
  return {
    id: "1",
    conversation_id: "conv-1",
    role: "user",
    content: "Hello world",
    attachments: [],
    created_at: "2024-01-01",
    ...overrides,
  };
}

describe("MessageBubble", () => {
  it("renders user message", () => {
    render(<MessageBubble message={makeMsg()} />);
    expect(screen.getByText("Hello world")).toBeDefined();
    expect(screen.getByText("You")).toBeDefined();
  });

  it("renders assistant message", () => {
    render(<MessageBubble message={makeMsg({ role: "assistant" })} />);
    expect(screen.getByText("Hello world")).toBeDefined();
    expect(screen.getByText("Luna")).toBeDefined();
  });

  it("renders custom assistant name", () => {
    render(
      <MessageBubble
        message={makeMsg({ role: "assistant" })}
        assistantName="MyBot"
      />,
    );
    expect(screen.getByText("MyBot")).toBeDefined();
  });

  it("renders streaming content", () => {
    render(
      <MessageBubble
        message={makeMsg({ role: "assistant", content: "" })}
        isStreaming
        streamingContent="Partial response"
      />,
    );
    expect(screen.getByText("Partial response")).toBeDefined();
  });

  it("renders attachments in message", () => {
    render(
      <MessageBubble
        message={makeMsg({
          attachments: [
            {
              id: "att-1",
              filename: "test.pdf",
              mime_type: "application/pdf",
              size: 100,
              preview_text: "",
            },
          ],
        })}
      />,
    );
    expect(screen.getByText("test.pdf")).toBeDefined();
  });

  it("shows loading dots when streaming with no content", () => {
    const { container } = render(
      <MessageBubble
        message={makeMsg({ role: "assistant", content: "" })}
        isStreaming
        streamingContent=""
      />,
    );
    const dots = container.querySelectorAll(".animate-bounce");
    expect(dots.length).toBeGreaterThan(0);
  });
});
