import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      className="min-h-screen flex items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center gap-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
        >
          <Sparkles className="w-12 h-12 text-primary" strokeWidth={1.75} />
        </motion.div>
        <motion.h1
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
          className="text-display-3 text-foreground font-bold"
        >
          Luna
        </motion.h1>
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
          className="text-muted text-body"
        >
          Loading...
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <Spinner size="lg" />
        </motion.div>
      </div>
    </motion.div>
  );
}
