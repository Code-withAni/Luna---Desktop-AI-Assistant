import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { listMemories, deleteMemory, clearAllMemories, deleteMemoriesByCategory, type Memory } from "@/lib/api";
import { Brain, Trash2, ArrowLeft, AlertCircle } from "lucide-react";

interface MemoriesViewProps {
  onBack: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  preference: "Preferences",
  fact: "Facts",
  personal_info: "Personal Info",
  other: "Other",
};

const CATEGORY_ORDER = ["preference", "fact", "personal_info", "other"];

function groupByCategory(memories: Memory[]): Map<string, Memory[]> {
  const groups = new Map<string, Memory[]>();
  for (const cat of CATEGORY_ORDER) {
    groups.set(cat, []);
  }
  for (const m of memories) {
    const cat = m.category || "other";
    if (!groups.has(cat)) {
      groups.set(cat, []);
    }
    groups.get(cat)!.push(m);
  }
  return groups;
}

export function MemoriesView({ onBack }: MemoriesViewProps) {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [clearConfirm, setClearConfirm] = useState(false);

  const { data: memories = [], isLoading, isError } = useQuery({
    queryKey: ["memories"],
    queryFn: listMemories,
    refetchInterval: 5000,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMemory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] });
      setDeleteTarget(null);
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearAllMemories,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] });
      setClearConfirm(false);
    },
  });

  const clearFactsMutation = useMutation({
    mutationFn: () => deleteMemoriesByCategory("fact"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] });
    },
  });

  const factMemories = memories.filter((m) => m.category === "fact");
  const groups = groupByCategory(memories);

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex items-center gap-3 p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Brain className="w-5 h-5 text-primary" />
        <h1 className="text-lg font-semibold">Memories</h1>
        <div className="flex-1" />
        {factMemories.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="text-destructive border-destructive/30 hover:bg-destructive/10 mr-2"
            onClick={() => clearFactsMutation.mutate()}
            disabled={clearFactsMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Clear Facts
          </Button>
        )}
        {memories.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="text-destructive border-destructive/30 hover:bg-destructive/10"
            onClick={() => setClearConfirm(true)}
            disabled={clearMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          )}

          {isError && (
            <div className="flex items-center gap-2 text-destructive justify-center py-12">
              <AlertCircle className="w-5 h-5" />
              <p>Failed to load memories.</p>
            </div>
          )}

          {!isLoading && !isError && memories.length === 0 && (
            <div className="text-center py-12">
              <Brain className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No memories yet.</p>
              <p className="text-sm text-muted-foreground/60 mt-1">
                Memories are automatically extracted from conversations.
              </p>
            </div>
          )}

          {!isLoading && !isError && memories.length > 0 && (
            <>
              {CATEGORY_ORDER.map((cat) => {
                const items = groups.get(cat) || [];
                if (items.length === 0) return null;
                return (
                  <section key={cat}>
                    <h2 className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      {CATEGORY_LABELS[cat] || cat}
                    </h2>
                    <div className="space-y-2">
                      {items.map((memory) => (
                        <div
                          key={memory.id}
                          className="group flex items-start gap-3 rounded-lg border p-3 hover:bg-accent/50 transition-colors"
                        >
                          <p className="flex-1 text-sm leading-relaxed pt-0.5">
                            {memory.content}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 h-7 w-7 shrink-0 -mr-1"
                            onClick={() => setDeleteTarget(memory.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </>
          )}
        </div>
      </ScrollArea>

      <Dialog open={deleteTarget !== null} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete memory</DialogTitle>
            <DialogDescription>
              This memory will be permanently removed. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget)}
              disabled={deleteMutation.isPending}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={clearConfirm} onOpenChange={(o) => !o && setClearConfirm(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear all memories</DialogTitle>
            <DialogDescription>
              This will permanently delete all {memories.length} memories. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => clearMutation.mutate()}
              disabled={clearMutation.isPending}
            >
              Clear All
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
