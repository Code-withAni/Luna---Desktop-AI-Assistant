import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AttachmentChips } from "@/components/AttachmentChips";
import type { Attachment } from "@/lib/api";

const attachments: Attachment[] = [
  {
    id: "1",
    filename: "doc.pdf",
    mime_type: "application/pdf",
    size: 1000,
    preview_text: "pdf content",
  },
  {
    id: "2",
    filename: "photo.jpg",
    mime_type: "image/jpeg",
    size: 2000,
    preview_text: "[Image file]",
  },
];

describe("AttachmentChips", () => {
  it("renders nothing with empty array", () => {
    const { container } = render(<AttachmentChips attachments={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("renders attachment chips", () => {
    render(<AttachmentChips attachments={attachments} />);
    expect(screen.getByText("doc.pdf")).toBeDefined();
    expect(screen.getByText("photo.jpg")).toBeDefined();
  });

  it("calls onRemove when remove button clicked", () => {
    const onRemove = vi.fn();
    render(<AttachmentChips attachments={[attachments[0]]} onRemove={onRemove} />);
    const removeBtn = screen.getByRole("button");
    fireEvent.click(removeBtn);
    expect(onRemove).toHaveBeenCalledWith("1");
  });
});
