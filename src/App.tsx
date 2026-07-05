import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { QueryProvider } from "@/providers/QueryProvider";
import { getSettings, saveSettings } from "@/lib/api";
import { OnboardingScreen } from "@/components/OnboardingScreen";
import { ChatScreen } from "@/components/ChatScreen";

function AppContent() {
  const {
    data: settings,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
    retry: 1,
  });

  const saveMutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: () => {
      refetch();
    },
  });

  useEffect(() => {
    if (settings?.theme) {
      document.documentElement.classList.toggle("dark", settings.theme === "dark");
    }
  }, [settings?.theme]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <p className="text-destructive">Unable to connect to backend.</p>
          <p className="text-sm text-muted-foreground">
            Ensure the backend is running on port 8020.
          </p>
        </div>
      </div>
    );
  }

  if (!settings?.onboarding_complete) {
    return (
      <OnboardingScreen
        onComplete={(final) => {
          saveMutation.mutate(final);
        }}
      />
    );
  }

  return <ChatScreen settings={settings} />;
}

function App() {
  return (
    <QueryProvider>
      <AppContent />
    </QueryProvider>
  );
}

export default App;
