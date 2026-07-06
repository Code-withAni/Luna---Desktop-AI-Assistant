import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmationCard } from "@/components/ConfirmationCard";

describe("ConfirmationCard", () => {
  const mockAction = {
    actionId: "test-action-123",
    actionType: "create_note",
    description: "Create a note titled 'Test Note'",
    params: { title: "Test Note", content: "test content" },
  };

  it("renders the action description", () => {
    render(
      <ConfirmationCard
        action={mockAction}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(screen.getByText("Create Note")).toBeDefined();
    expect(screen.getByText("Create a note titled 'Test Note'")).toBeDefined();
  });

  it("renders action type labels correctly", () => {
    const reminderAction = {
      ...mockAction,
      actionType: "create_reminder" as const,
      description: "Create a reminder: 'Call dentist'",
    };
    render(
      <ConfirmationCard
        action={reminderAction}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(screen.getByText("Create Reminder")).toBeDefined();
    expect(screen.getByText("Create a reminder: 'Call dentist'")).toBeDefined();
  });

  it("renders search_files label", () => {
    const searchAction = {
      ...mockAction,
      actionType: "search_files" as const,
      description: "Search for files matching 'resume'",
    };
    render(
      <ConfirmationCard
        action={searchAction}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(screen.getByText("Search Files")).toBeDefined();
    expect(screen.getByText("Search for files matching 'resume'")).toBeDefined();
  });

  it("renders launch_app label", () => {
    const launchAction = {
      ...mockAction,
      actionType: "launch_app" as const,
      description: "Launch application 'Notepad'",
    };
    render(
      <ConfirmationCard
        action={launchAction}
        onApprove={() => {}}
        onDeny={() => {}}
      />,
    );
    expect(screen.getByText("Launch Application")).toBeDefined();
    expect(screen.getByText("Launch application 'Notepad'")).toBeDefined();
  });

  it("calls onApprove when Approve button is clicked", async () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    const user = userEvent.setup();

    render(
      <ConfirmationCard
        action={mockAction}
        onApprove={onApprove}
        onDeny={onDeny}
      />,
    );

    const approveButton = screen.getByText("Approve");
    await user.click(approveButton);

    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onDeny).not.toHaveBeenCalled();
  });

  it("calls onDeny when Deny button is clicked", async () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    const user = userEvent.setup();

    render(
      <ConfirmationCard
        action={mockAction}
        onApprove={onApprove}
        onDeny={onDeny}
      />,
    );

    const denyButton = screen.getByText("Deny");
    await user.click(denyButton);

    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(onApprove).not.toHaveBeenCalled();
  });

  it("does not fire callbacks on render", () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();

    render(
      <ConfirmationCard
        action={mockAction}
        onApprove={onApprove}
        onDeny={onDeny}
      />,
    );

    expect(onApprove).not.toHaveBeenCalled();
    expect(onDeny).not.toHaveBeenCalled();
  });
});
