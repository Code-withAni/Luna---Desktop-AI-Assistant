import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/appStore";

export function WelcomeScreen() {
  const setView = useAppStore((s) => s.setView);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
        className="flex flex-col items-center text-center max-w-md gap-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-primary" strokeWidth={1.75} />
          </div>
        </motion.div>

        <h1 className="text-heading-1 text-foreground font-bold">
          Welcome to Luna
        </h1>

        <p className="text-muted text-body">
          Your private AI assistant
        </p>

        <div className="flex flex-col items-center gap-3 mt-2">
          <Button
            onClick={() => setView("chat")}
            className="rounded-full bg-primary hover:bg-primary/90 px-8 py-2"
          >
            Get Started
          </Button>
          <button
            onClick={() => setView("about")}
            className="text-small text-muted hover:text-foreground transition-colors underline underline-offset-2"
          >
            About Luna
          </button>
        </div>
      </motion.div>
    </div>
  );
}
