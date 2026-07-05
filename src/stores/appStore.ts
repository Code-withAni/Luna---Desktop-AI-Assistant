import { create } from "zustand";

interface AppState {
  isReady: boolean;
  backendStatus: string;
  osInfo: Record<string, string> | null;
  setReady: (ready: boolean) => void;
  setBackendStatus: (status: string) => void;
  setOsInfo: (info: Record<string, string>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isReady: false,
  backendStatus: "checking",
  osInfo: null,
  setReady: (ready) => set({ isReady: ready }),
  setBackendStatus: (status) => set({ backendStatus: status }),
  setOsInfo: (info) => set({ osInfo: info }),
}));
