import { X, FileText, Image } from "lucide-react";
import type { Attachment } from "@/lib/api";

interface AttachmentChipsProps {
  attachments: Attachment[];
  onRemove?: (id: string) => void;
}

export function AttachmentChips({ attachments, onRemove }: AttachmentChipsProps) {
  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {attachments.map((att) => (
        <div
          key={att.id}
          className="flex items-center gap-1.5 text-xs bg-background/50 rounded-full px-2.5 py-1"
        >
          {att.mime_type.startsWith("image/") ? (
            <Image className="w-3 h-3" />
          ) : (
            <FileText className="w-3 h-3" />
          )}
          <span className="max-w-[120px] truncate">{att.filename}</span>
          {onRemove && (
            <button
              onClick={() => onRemove(att.id)}
              className="ml-0.5 hover:text-destructive transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
