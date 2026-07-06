import { motion } from "framer-motion";
import { WifiOff } from "lucide-react";
import { useChatStore } from "@/stores/chatStore";

export function ConnectionStatus() {
  const { connectionState, connectionError } = useChatStore();

  if (connectionState === "connected") return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute top-0 left-0 right-0 z-10"
    >
      <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-2 flex items-center justify-center gap-2 text-sm text-destructive">
        {connectionState === "connecting" ? (
          <>
            <div className="w-4 h-4 border-2 border-destructive/30 border-t-destructive rounded-full animate-spin" />
            Connecting to assistant...
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4" />
            <span>{connectionError ?? "Unable to connect. Check that LM Studio is running."}</span>
          </>
        )}
      </div>
    </motion.div>
  );
}
