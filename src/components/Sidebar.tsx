import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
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
import { Separator } from "@/components/ui/separator";
import { Plus, MessageSquare, Trash2, Menu, X, Brain } from "lucide-react";
import {
  listConversations,
  createConversation,
  deleteConversation,
} from "@/lib/api";
import { useChatStore } from "@/stores/chatStore";
import type { Conversation } from "@/lib/api";

interface SidebarProps {
  onNewChat: (id: string) => void;
  onMemories: () => void;
}

export function Sidebar({ onNewChat, onMemories }: SidebarProps) {
  const queryClient = useQueryClient();
  const {
    activeConversationId,
    setActiveConversation,
    setMessages,
    reset,
  } = useChatStore();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: conversations = [] } = useQuery({
    queryKey: ["conversations"],
    queryFn: listConversations,
    refetchInterval: 5000,
  });

  const createMutation = useMutation({
    mutationFn: createConversation,
    onSuccess: (conv) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      onNewChat(conv.id);
      setActiveConversation(conv.id);
      setMessages([]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteConversation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      if (deleteTarget === activeConversationId) {
        reset();
      }
      setDeleteTarget(null);
    },
  });

  const handleSelect = (conv: Conversation) => {
    setActiveConversation(conv.id);
    setMobileOpen(false);
  };

  const handleNewChat = () => {
    createMutation.mutate(undefined);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col">
      <div className="p-3 space-y-1">
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={handleNewChat}
          disabled={createMutation.isPending}
        >
          <Plus className="w-4 h-4" />
          New Chat
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
          onClick={onMemories}
        >
          <Brain className="w-4 h-4" />
          Memories
        </Button>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {conversations.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              No conversations yet
            </p>
          )}
          {conversations.map((conv) => (
            <motion.div
              key={conv.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`group flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors ${
                conv.id === activeConversationId
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => handleSelect(conv)}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">
                {conv.title || "New conversation"}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 h-6 w-6 shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteTarget(conv.id);
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      <Dialog open={deleteTarget !== null} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete conversation</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All messages will be permanently deleted.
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
    </div>
  );

  return (
    <>
      <button
        className="fixed top-3 left-3 z-50 p-2 rounded-md hover:bg-accent md:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <aside className="w-0 md:w-72 transition-all duration-300 border-r bg-sidebar-background overflow-hidden">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed left-0 top-0 bottom-0 w-72 bg-sidebar-background border-r z-50"
          >
            {sidebarContent}
          </motion.div>
        </div>
      )}
    </>
  );
}
