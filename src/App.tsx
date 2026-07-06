import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { QueryProvider } from "@/providers/QueryProvider";
import { getSettings, saveSettings } from "@/lib/api";
import { useAppStore } from "@/stores/appStore";
import { SplashScreen } from "@/components/SplashScreen";
import { OnboardingScreen } from "@/components/OnboardingScreen";
import { Sidebar } from "@/components/Sidebar";
import { ChatScreen } from "@/components/ChatScreen";
import { useReminderNotifications } from "@/hooks/useReminderNotifications";
import { Dashboard } from "@/components/Dashboard";
import { Settings } from "@/components/Settings";
import { AgentManager } from "@/components/AgentManager";
import { ProjectManager } from "@/components/ProjectManager";
import { ChatHistory } from "@/components/ChatHistory";
import { Search } from "@/components/Search";
import { ModelSelector } from "@/components/ModelSelector";
import { FileExplorer } from "@/components/FileExplorer";
import { AboutPage } from "@/components/AboutPage";
import { CommandPalette } from "@/components/CommandPalette";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle } from "lucide-react";

function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

function AppContent() {
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const setSettings = useAppStore((s) => s.setSettings);

  useReminderNotifications();

  const { data: backendSettings, isLoading, isError, refetch } = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
    retry: 5,
    retryDelay: 2000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  const saveMutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: () => {
      refetch();
    },
  });

  useEffect(() => {
    if (backendSettings) {
      setSettings(backendSettings);
    }
  }, [backendSettings, setSettings]);

  useEffect(() => {
    if (backendSettings?.theme) {
      document.documentElement.classList.toggle("dark", backendSettings.theme === "dark");
    }
  }, [backendSettings?.theme]);

  if (isLoading && !backendSettings) {
    return <SplashScreen />;
  }

  if (isError && !backendSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center text-center gap-4 max-w-sm">
          <AlertCircle className="w-10 h-10 text-danger" strokeWidth={1.75} />
          <div>
            <p className="text-small text-danger font-medium">Unable to connect to backend.</p>
            <p className="text-caption text-muted mt-1">
              Ensure the backend is running on port 8020.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => refetch()}
            className="mt-2"
          >
            <RefreshCw className="w-4 h-4 mr-2" strokeWidth={1.75} />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (backendSettings && !backendSettings.onboarding_complete) {
    return (
      <OnboardingScreen
        onComplete={(final) => {
          saveMutation.mutate(final);
          setView("chat");
        }}
      />
    );
  }

  if (view === "chat" || !view) {
    return (
      <>
        <ChatScreen settings={backendSettings ?? null} />
        <CommandPalette />
      </>
    );
  }

  const pageContent = () => {
    switch (view) {
      case "dashboard":
        return <Dashboard />;
      case "settings":
        return <Settings />;
      case "agents":
        return <AgentManager />;
      case "projects":
        return <ProjectManager />;
      case "history":
        return <ChatHistory />;
      case "search":
        return <Search />;
      case "models":
        return <ModelSelector />;
      case "files":
        return <FileExplorer />;
      case "about":
        return <AboutPage />;
      default:
        return null;
    }
  };

  return (
    <>
      <PageLayout>{pageContent()}</PageLayout>
      <CommandPalette />
    </>
  );
}

function App() {
  return (
    <QueryProvider>
      <AppContent />
    </QueryProvider>
  );
}

export default App;
