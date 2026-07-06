import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PendingAction } from "@/stores/chatStore";

interface ConfirmationCardProps {
  action: PendingAction;
  onApprove: () => void;
  onDeny: () => void;
}

const ACTION_LABELS: Record<string, string> = {
  create_note: "Create Note",
  create_reminder: "Create Reminder",
  create_excel: "Create Excel",
  search_files: "Search Files",
  launch_app: "Launch Application",
  summarize_document: "Summarize Document",
};

export function ConfirmationCard({ action, onApprove, onDeny }: ConfirmationCardProps) {
  const label = ACTION_LABELS[action.actionType] || "Action";

  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
          <Check className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onDeny}>
          <X className="w-4 h-4 mr-1" />
          Deny
        </Button>
        <Button variant="primary" size="sm" onClick={onApprove}>
          <Check className="w-4 h-4 mr-1" />
          Approve
        </Button>
      </div>
    </div>
  );
}
