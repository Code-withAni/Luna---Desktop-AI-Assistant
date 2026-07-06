import { motion } from "framer-motion";
import { Sparkles, Code2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AboutPage() {
  return (
    <div className="p-6 h-full flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
        className="flex flex-col items-center text-center max-w-md gap-5"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        >
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-primary" strokeWidth={1.75} />
          </div>
        </motion.div>

        <h1 className="text-display-3 text-foreground font-bold">Luna</h1>
        <p className="text-small text-muted -mt-2">Version 0.1.0</p>
        <p className="text-body text-muted max-w-sm">
          A private, local AI assistant that respects your privacy and runs entirely on your machine.
        </p>

        <div className="w-full bg-surface border border-border rounded-xl p-4 space-y-2 text-left">
          <h3 className="text-small font-semibold text-foreground">Tech Stack</h3>
          <div className="grid grid-cols-2 gap-1 text-small text-muted">
            <span>React 19</span>
            <span>TypeScript</span>
            <span>Tailwind CSS v4</span>
            <span>Framer Motion</span>
            <span>Rust (Tauri)</span>
            <span>Python (Backend)</span>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <Button variant="secondary" className="gap-2" asChild>
            <a href="#" target="_blank" rel="noopener noreferrer">
              <Code2 className="w-4 h-4" strokeWidth={1.75} />
              GitHub
            </a>
          </Button>
          <Button variant="secondary" className="gap-2" asChild>
            <a href="#" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
              Docs
            </a>
          </Button>
        </div>

        <p className="text-caption text-muted">
          &copy; 2026 Luna Project. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}
