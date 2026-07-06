import { useState } from "react";
import { motion } from "framer-motion";
import { FolderKanban, Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

const lunaEase: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

interface Project {
  id: string;
  name: string;
  description: string;
  fileCount: number;
  lastModified: string;
}

const initialProjects: Project[] = [
  {
    id: "1",
    name: "Luna App",
    description: "AI assistant desktop application",
    fileCount: 48,
    lastModified: "2h ago",
  },
  {
    id: "2",
    name: "Data Pipeline",
    description: "ETL and data processing pipeline",
    fileCount: 23,
    lastModified: "1d ago",
  },
  {
    id: "3",
    name: "Website Redesign",
    description: "Company website redesign project",
    fileCount: 67,
    lastModified: "3d ago",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: lunaEase } },
};

export function ProjectManager() {
  const [projects] = useState<Project[]>(initialProjects);

  if (projects.length === 0) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
          className="flex flex-col items-center gap-4 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center">
            <FolderKanban className="w-8 h-8 text-muted" strokeWidth={1.75} />
          </div>
          <h2 className="text-heading-3 text-foreground font-semibold">No projects yet</h2>
          <p className="text-small text-muted max-w-xs">
            Create your first project to organize your files and work.
          </p>
          <Button className="rounded-full bg-primary hover:bg-primary/90 mt-2">
            <Plus className="w-4 h-4 mr-1" strokeWidth={1.75} />
            New Project
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-heading-2 text-foreground font-bold">Projects</h1>
          <p className="text-small text-muted mt-1">Manage your projects</p>
        </div>
        <Button className="rounded-full bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-1" strokeWidth={1.75} />
          New Project
        </Button>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-3"
      >
        {projects.map((project) => (
          <motion.div
            key={project.id}
            variants={cardVariants}
            className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5 text-primary" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-small font-semibold text-foreground">{project.name}</h3>
              <p className="text-small text-muted truncate">{project.description}</p>
            </div>
            <div className="flex items-center gap-4 text-caption text-muted shrink-0">
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" strokeWidth={1.75} />
                {project.fileCount} files
              </span>
              <span>{project.lastModified}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
