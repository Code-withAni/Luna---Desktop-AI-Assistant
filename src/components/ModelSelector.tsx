import { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const lunaEase: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

interface Model {
  id: string;
  name: string;
  provider: string;
  status: "Loaded" | "Not loaded" | "Error";
  size: string;
}

const initialModels: Model[] = [
  { id: "1", name: "Llama 3.1 8B", provider: "Meta", status: "Loaded", size: "8.0 GB" },
  { id: "2", name: "Mistral 7B", provider: "Mistral AI", status: "Loaded", size: "7.0 GB" },
  { id: "3", name: "Phi-3 Mini", provider: "Microsoft", status: "Not loaded", size: "3.8 GB" },
  { id: "4", name: "Gemma 2B", provider: "Google", status: "Not loaded", size: "2.0 GB" },
  { id: "5", name: "CodeLlama 7B", provider: "Meta", status: "Error", size: "7.0 GB" },
];

const statusVariant: Record<string, "success" | "default" | "danger"> = {
  Loaded: "success",
  "Not loaded": "default",
  Error: "danger",
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: lunaEase } },
};

export function ModelSelector() {
  const [models] = useState<Model[]>(initialModels);
  const [selectedId, setSelectedId] = useState<string>("1");

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-heading-2 text-foreground font-bold">Models</h1>
        <p className="text-small text-muted mt-1">Manage AI language models</p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-2"
      >
        {models.map((model) => {
          const isSelected = model.id === selectedId;
          return (
            <motion.div
              key={model.id}
              variants={cardVariants}
              onClick={() => setSelectedId(model.id)}
              className={`bg-surface border rounded-xl p-4 flex items-center gap-4 cursor-pointer transition-all ${
                isSelected
                  ? "border-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                  isSelected ? "border-primary" : "border-muted"
                }`}
              >
                {isSelected && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                )}
              </div>

              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5 text-primary" strokeWidth={1.75} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-small font-semibold text-foreground">{model.name}</h3>
                  <span className="text-caption text-muted">by {model.provider}</span>
                </div>
                <p className="text-caption text-muted">{model.size}</p>
              </div>

              <Badge variant={statusVariant[model.status]}>
                {model.status}
              </Badge>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="mt-6">
        <Button variant="secondary" className="gap-2">
          <RefreshCw className="w-4 h-4" strokeWidth={1.75} />
          Check for models
        </Button>
      </div>
    </div>
  );
}
