import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "@/components/EmptyState";

describe("EmptyState", () => {
  it("renders welcome message", () => {
    render(<EmptyState />);
    expect(screen.getByText("Welcome to Luna")).toBeDefined();
  });

  it("renders user name when provided", () => {
    render(<EmptyState userName="Alice" />);
    expect(screen.getByText("Hello, Alice")).toBeDefined();
  });

  it("shows select conversation message when conversations exist", () => {
    render(<EmptyState hasConversations />);
    expect(
      screen.getByText("Select a conversation or start a new chat."),
    ).toBeDefined();
  });
});
