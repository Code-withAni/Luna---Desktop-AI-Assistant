import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sparkles, Shield, User, ChevronRight, ChevronLeft } from "lucide-react";
import type { UserSettings } from "@/lib/api";

const steps = [
  {
    id: "welcome",
    icon: Sparkles,
    title: "Welcome to Luna",
    description: "Your local-first AI assistant that respects your privacy.",
  },
  {
    id: "values",
    icon: Shield,
    title: "Built for You",
    description:
      "Local-first means everything runs on your machine. Privacy-first means your data stays yours. Personalized assistant that adapts to you.",
  },
  {
    id: "setup",
    icon: User,
    title: "Set Up Your Assistant",
    description: "Customize your experience.",
  },
];

const languages = ["English", "Spanish", "French", "German", "Chinese", "Japanese"];

interface OnboardingScreenProps {
  onComplete: (settings: UserSettings) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [settings, setSettings] = useState<UserSettings>({
    user_name: "",
    assistant_name: "Luna",
    theme: "dark",
    language: "English",
    onboarding_complete: false,
  });

  const canProceed = () => {
    if (step === 2) {
      return settings.user_name.trim().length > 0;
    }
    return true;
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep((s) => s + 1);
    } else {
      const final = { ...settings, onboarding_complete: true };
      onComplete(final);
    }
  };

  const handlePrev = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const currentStep = steps[step];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-lg">
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div
              key={s.id}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? "w-8 bg-primary" : i < step ? "w-2 bg-primary/50" : "w-2 bg-muted"
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {step < 2 ? (
              <div className="text-center space-y-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                >
                  <currentStep.icon className="w-16 h-16 mx-auto text-primary" />
                </motion.div>
                <h1 className="text-3xl font-bold">{currentStep.title}</h1>
                <p className="text-muted-foreground text-lg">{currentStep.description}</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold">{currentStep.title}</h1>
                  <p className="text-muted-foreground mt-2">{currentStep.description}</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="user_name">Your Name</Label>
                    <Input
                      id="user_name"
                      placeholder="Enter your name"
                      value={settings.user_name}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, user_name: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="assistant_name">Assistant Name</Label>
                    <Input
                      id="assistant_name"
                      placeholder="Luna"
                      value={settings.assistant_name}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, assistant_name: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Theme</Label>
                    <RadioGroup
                      value={settings.theme}
                      onValueChange={(v) =>
                        setSettings((s) => ({ ...s, theme: v as "light" | "dark" }))
                      }
                      className="flex gap-4"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="light" id="theme-light" />
                        <Label htmlFor="theme-light" className="cursor-pointer">Light</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="dark" id="theme-dark" />
                        <Label htmlFor="theme-dark" className="cursor-pointer">Dark</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="language">Language</Label>
                    <Select
                      value={settings.language}
                      onValueChange={(v) => setSettings((s) => ({ ...s, language: v }))}
                    >
                      <SelectTrigger id="language">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang} value={lang}>
                            {lang}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-8">
          <Button variant="ghost" onClick={handlePrev} disabled={step === 0}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <Button onClick={handleNext} disabled={!canProceed()}>
            {step < steps.length - 1 ? (
              <>
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </>
            ) : (
              "Get Started"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
