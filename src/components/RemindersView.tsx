import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  listReminders,
  updateReminder,
  deleteReminder,
  type Reminder,
} from "@/lib/api";
import { Bell, Trash2, ArrowLeft, CheckCircle, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RemindersViewProps {
  onBack: () => void;
}

export function RemindersView({ onBack }: RemindersViewProps) {
  const queryClient = useQueryClient();

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ["reminders"],
    queryFn: listReminders,
    refetchInterval: 5000,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      updateReminder(id, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteReminder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
  });

  const pending = reminders.filter((r) => !r.completed);
  const completed = reminders.filter((r) => r.completed);

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex items-center gap-3 p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Bell className="w-5 h-5 text-primary" />
        <h1 className="text-lg font-semibold">Reminders</h1>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          )}

          {!isLoading && reminders.length === 0 && (
            <div className="text-center py-12">
              <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No reminders yet.</p>
              <p className="text-sm text-muted-foreground/60 mt-1">
                Ask Luna to create a reminder for you.
              </p>
            </div>
          )}

          {pending.length > 0 && (
            <section>
              <h2 className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                Pending
              </h2>
              <div className="space-y-2">
                {pending.map((r) => (
                  <ReminderItem
                    key={r.id}
                    reminder={r}
                    onToggle={() =>
                      toggleMutation.mutate({ id: r.id, completed: true })
                    }
                    onDelete={() => deleteMutation.mutate(r.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {completed.length > 0 && (
            <section>
              <h2 className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                Completed
              </h2>
              <div className="space-y-2">
                {completed.map((r) => (
                  <ReminderItem
                    key={r.id}
                    reminder={r}
                    onToggle={() =>
                      toggleMutation.mutate({ id: r.id, completed: false })
                    }
                    onDelete={() => deleteMutation.mutate(r.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function ReminderItem({
  reminder,
  onToggle,
  onDelete,
}: {
  reminder: Reminder;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const isCompleted = !!reminder.completed;

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-lg border p-3 transition-colors",
        isCompleted && "opacity-60",
      )}
    >
      <button
        onClick={onToggle}
        className="mt-0.5 shrink-0 text-muted-foreground hover:text-primary transition-colors"
      >
        {isCompleted ? (
          <CheckCircle className="w-4 h-4 text-primary" />
        ) : (
          <Circle className="w-4 h-4" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm leading-relaxed",
            isCompleted && "line-through text-muted-foreground",
          )}
        >
          {reminder.content}
        </p>
        {reminder.due_at && (
          <p className="text-xs text-muted-foreground/60 mt-1">
            Due: {new Date(reminder.due_at).toLocaleDateString()}
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="opacity-0 group-hover:opacity-100 h-7 w-7 shrink-0 -mr-1"
        onClick={onDelete}
      >
        <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
      </Button>
    </div>
  );
}
