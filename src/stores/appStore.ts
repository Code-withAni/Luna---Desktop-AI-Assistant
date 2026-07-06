import { create } from "zustand";
import type { UserSettings } from "@/lib/api";

export type View =
  | "splash"
  | "welcome"
  | "chat"
  | "dashboard"
  | "settings"
  | "agents"
  | "projects"
  | "history"
  | "search"
  | "models"
  | "files"
  | "about";

interface AppState {
  view: View;
  sidebarOpen: boolean;
  sidebarWidth: number;
  commandPaletteOpen: boolean;
  isReady: boolean;
  settings: UserSettings | null;
  setView: (view: View) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarWidth: (width: number) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setReady: (ready: boolean) => void;
  setSettings: (settings: UserSettings) => void;
}

export const useAppStore = create<AppState>((set) => ({
  view: "splash",
  sidebarOpen: true,
  sidebarWidth: 240,
  commandPaletteOpen: false,
  isReady: false,
  settings: null,
  setView: (view) => set({ view }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setReady: (ready) => set({ isReady: ready }),
  setSettings: (settings) => set({ settings }),
}));
