import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Folder, File, ArrowLeft, Home } from "lucide-react";

const lunaEase: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

interface FileEntry {
  name: string;
  type: "folder" | "file";
  size?: string;
  modified?: string;
}

interface FolderData {
  [path: string]: FileEntry[];
}

const fileSystem: FolderData = {
  "/": [
    { name: "src", type: "folder" },
    { name: "backend", type: "folder" },
    { name: "public", type: "folder" },
    { name: "package.json", type: "file", size: "2.4 KB", modified: "2h ago" },
    { name: "README.md", type: "file", size: "1.8 KB", modified: "1d ago" },
    { name: "tsconfig.json", type: "file", size: "0.5 KB", modified: "2d ago" },
  ],
  "/src": [
    { name: "components", type: "folder" },
    { name: "stores", type: "folder" },
    { name: "lib", type: "folder" },
    { name: "App.tsx", type: "file", size: "3.2 KB", modified: "3h ago" },
    { name: "main.tsx", type: "file", size: "0.8 KB", modified: "1d ago" },
    { name: "index.css", type: "file", size: "4.1 KB", modified: "1d ago" },
  ],
  "/src/components": [
    { name: "ui", type: "folder" },
    { name: "SplashScreen.tsx", type: "file", size: "1.5 KB", modified: "1h ago" },
    { name: "Dashboard.tsx", type: "file", size: "4.2 KB", modified: "2h ago" },
    { name: "Sidebar.tsx", type: "file", size: "6.8 KB", modified: "5h ago" },
  ],
  "/src/components/ui": [
    { name: "button.tsx", type: "file", size: "2.1 KB", modified: "1d ago" },
    { name: "card.tsx", type: "file", size: "1.8 KB", modified: "1d ago" },
    { name: "input.tsx", type: "file", size: "1.2 KB", modified: "2d ago" },
  ],
  "/src/stores": [
    { name: "appStore.ts", type: "file", size: "3.5 KB", modified: "4h ago" },
  ],
  "/src/lib": [
    { name: "utils.ts", type: "file", size: "0.4 KB", modified: "1d ago" },
    { name: "api.ts", type: "file", size: "2.8 KB", modified: "1d ago" },
  ],
  "/backend": [
    { name: "main.py", type: "file", size: "5.2 KB", modified: "1d ago" },
    { name: "requirements.txt", type: "file", size: "0.3 KB", modified: "3d ago" },
  ],
  "/public": [
    { name: "index.html", type: "file", size: "0.6 KB", modified: "1d ago" },
  ],
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { duration: 0.2, ease: lunaEase } },
};

export function FileExplorer() {
  const [currentPath, setCurrentPath] = useState("/");

  const entries = fileSystem[currentPath] ?? [];
  const folders = entries.filter((e) => e.type === "folder");
  const files = entries.filter((e) => e.type === "file");
  const sorted = [...folders, ...files];

  const segments = currentPath.split("/").filter(Boolean);

  const navigateTo = useCallback((name: string) => {
    const newPath = currentPath === "/" ? `/${name}` : `${currentPath}/${name}`;
    if (fileSystem[newPath]) {
      setCurrentPath(newPath);
    }
  }, [currentPath]);

  const goUp = useCallback(() => {
    if (currentPath === "/") return;
    const parent = segments.length === 1 ? "/" : `/${segments.slice(0, -1).join("/")}`;
    setCurrentPath(parent);
  }, [currentPath, segments]);

  const goHome = useCallback(() => {
    setCurrentPath("/");
  }, []);

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-heading-2 text-foreground font-bold">Files</h1>
      </div>

      <div className="flex items-center gap-2 mb-4 text-small">
        <button
          onClick={goHome}
          className="p-1.5 rounded-md hover:bg-surface transition-colors"
        >
          <Home className="w-4 h-4 text-muted" strokeWidth={1.75} />
        </button>
        {currentPath !== "/" && (
          <button
            onClick={goUp}
            className="p-1.5 rounded-md hover:bg-surface transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-muted" strokeWidth={1.75} />
          </button>
        )}
        <div className="flex items-center gap-1 text-muted">
          <button
            onClick={goHome}
            className="hover:text-foreground transition-colors"
          >
            Root
          </button>
          {segments.map((seg, i) => (
            <span key={seg} className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3" strokeWidth={1.75} />
              <span
                className={
                  i === segments.length - 1
                    ? "text-foreground font-medium"
                    : "hover:text-foreground transition-colors cursor-pointer"
                }
                onClick={() => {
                  const path =
                    i === 0 ? `/${seg}` : `/${segments.slice(0, i + 1).join("/")}`;
                  if (fileSystem[path]) setCurrentPath(path);
                }}
              >
                {seg}
              </span>
            </span>
          ))}
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="bg-surface border border-border rounded-xl overflow-hidden"
      >
        {sorted.length === 0 ? (
          <div className="p-8 text-center text-muted text-small">
            This folder is empty
          </div>
        ) : (
          sorted.map((entry) => (
            <motion.div
              key={entry.name}
              variants={itemVariants}
              onClick={() => entry.type === "folder" && navigateTo(entry.name)}
              className={`flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-b-0 transition-colors ${
                entry.type === "folder"
                  ? "cursor-pointer hover:bg-background"
                  : "hover:bg-background/50"
              }`}
            >
              {entry.type === "folder" ? (
                <Folder className="w-4 h-4 text-primary shrink-0" strokeWidth={1.75} />
              ) : (
                <File className="w-4 h-4 text-muted shrink-0" strokeWidth={1.75} />
              )}
              <span className="text-small text-foreground flex-1">{entry.name}</span>
              {entry.size && (
                <span className="text-caption text-muted">{entry.size}</span>
              )}
              {entry.modified && (
                <span className="text-caption text-muted">{entry.modified}</span>
              )}
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
