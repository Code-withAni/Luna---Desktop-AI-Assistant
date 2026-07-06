import { useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const languages = ["English", "Spanish", "French", "German", "Chinese", "Japanese"];
const models = ["gpt-4", "gpt-3.5-turbo", "claude-3", "llama-3", "mistral"];
const fontSizes = ["Small", "Medium", "Large"];

export function Settings() {
  const [tab, setTab] = useState("general");
  const [assistantName, setAssistantName] = useState("Luna");
  const [userName, setUserName] = useState("");
  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [fontSize, setFontSize] = useState("Medium");
  const [model, setModel] = useState("gpt-4");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState("2048");

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-heading-2 text-foreground font-bold">Settings</h1>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="ai">AI</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            className="space-y-6 max-w-xl"
          >
            <div className="bg-surface border border-border rounded-xl p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="assistant-name">Assistant Name</Label>
                <Input
                  id="assistant-name"
                  value={assistantName}
                  onChange={(e) => setAssistantName(e.target.value)}
                  placeholder="Luna"
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-name">User Name</Label>
                <Input
                  id="user-name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name"
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language" className="bg-background">
                    <SelectValue />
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
          </motion.div>
        </TabsContent>

        <TabsContent value="appearance">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            className="space-y-6 max-w-xl"
          >
            <div className="bg-surface border border-border rounded-xl p-4 space-y-4">
              <div>
                <Label className="mb-2 block">Theme</Label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme("dark")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-small transition-colors ${
                      theme === "dark"
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border text-muted hover:text-foreground"
                    }`}
                  >
                    <Moon className="w-4 h-4" strokeWidth={1.75} />
                    Dark
                  </button>
                  <button
                    onClick={() => setTheme("light")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-small transition-colors ${
                      theme === "light"
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border text-muted hover:text-foreground"
                    }`}
                  >
                    <Sun className="w-4 h-4" strokeWidth={1.75} />
                    Light
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="font-size">Font Size</Label>
                <Select value={fontSize} onValueChange={setFontSize}>
                  <SelectTrigger id="font-size" className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fontSizes.map((size) => (
                      <SelectItem key={size} value={size}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="ai">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            className="space-y-6 max-w-xl"
          >
            <div className="bg-surface border border-border rounded-xl p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger id="model" className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="temperature">
                  Temperature: {temperature.toFixed(1)}
                </Label>
                <input
                  id="temperature"
                  type="range"
                  min={0}
                  max={2}
                  step={0.1}
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full h-2 bg-surface rounded-full appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-caption text-muted">
                  <span>0</span>
                  <span>2</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-tokens">Max Tokens</Label>
                <Input
                  id="max-tokens"
                  type="number"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(e.target.value)}
                  className="bg-background"
                />
              </div>
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="about">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
            className="space-y-6 max-w-xl"
          >
            <div className="bg-surface border border-border rounded-xl p-4 space-y-3">
              <h3 className="text-heading-3 text-foreground font-semibold">Luna</h3>
              <p className="text-small text-muted">Version 0.1.0</p>
              <p className="text-small text-muted">
                A private, local-first AI assistant built with modern web technologies.
              </p>
              <div className="pt-2 space-y-1">
                <p className="text-caption text-muted">
                  Built with React 19, TypeScript, Tailwind CSS, and Rust (Tauri)
                </p>
                <p className="text-caption text-muted">
                  &copy; 2026 Luna Project
                </p>
              </div>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>

      <div className="mt-6">
        <Button className="rounded-full bg-primary hover:bg-primary/90 px-6">
          Save Changes
        </Button>
      </div>
    </div>
  );
}
