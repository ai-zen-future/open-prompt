"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/components/providers/i18n-provider";
import { SettingsDialog } from "@/components/settings/settings-dialog";
import { ChatInput } from "@/components/home/chat-input";
import {
  ExamplePrompts,
  defaultExamples,
} from "@/components/home/example-prompts";
import { useSettings } from "@/hooks/use-settings";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Sparkles, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function HomePage() {
  const { t, locale, setLocale } = useI18n();
  const { apiKey } = useSettings();
  const { toast } = useToast();
  const router = useRouter();
  const [input, setInput] = useState("");
  const [targetLanguage, setTargetLanguage] = useState(locale); // Default to current UI locale
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleLanguage = () => {
    const newLocale = locale === "en" ? "zh" : "en";
    setLocale(newLocale);
    setTargetLanguage(newLocale); // Also update target language when UI language changes
  };

  const handleExampleClick = (exampleText: string) => {
    setInput(exampleText);
    // Scroll to input
    document.getElementById("chat-input")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const handleGenerate = async () => {
    // Validate input
    if (!input.trim()) {
      toast({
        title: t.common.error,
        description: "Please enter a prompt",
        variant: "destructive",
      });
      return;
    }

    // Validate API key
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenAI API key in settings",
        variant: "destructive",
      });
      setSettingsOpen(true);
      return;
    }

    setIsGenerating(true);

    try {
      // Store input and new instance ID in sessionStorage for progress page
      sessionStorage.setItem("userInput", input);
      sessionStorage.setItem("instanceId", crypto.randomUUID());
      sessionStorage.setItem("targetLanguage", targetLanguage);

      // Navigate to progress page
      router.push("/progress");
    } catch (error) {
      console.error("Generation error:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to start generation",
        variant: "destructive",
      });
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">{t.home.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleLanguage}>
              {locale === "en" ? "中文" : "EN"}
            </Button>
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSettingsOpen(true)}
              className="relative"
            >
              <Settings className="h-4 w-4" />
              {!apiKey && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center animate-fade-in">
          <h2 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            {t.home.title}
          </h2>
          <p className="text-lg text-muted-foreground">{t.home.subtitle}</p>
        </div>

        {/* Input Section */}
        <Card
          className="mb-8 p-6 animate-fade-in"
          style={{ animationDelay: "100ms" }}
        >
          <h3 className="mb-4 text-lg font-semibold">
            {t.home.createYourPrompt}
          </h3>
          <div className="flex flex-col gap-4">
            <ChatInput
              value={input}
              onChange={setInput}
              onSubmit={handleGenerate}
              loading={isGenerating}
              disabled={isGenerating}
              extraActions={
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {t.home.targetLanguage}:
                  </span>
                  <select
                    className="h-7 rounded-md border border-input bg-background px-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={targetLanguage}
                    onChange={(e) =>
                      setTargetLanguage(e.target.value as "en" | "zh")
                    }
                    disabled={isGenerating}
                  >
                    <option value="en">EN</option>
                    <option value="zh">中文</option>
                  </select>
                </div>
              }
            />
          </div>
        </Card>

        {/* Examples Section */}
        <div className="animate-fade-in" style={{ animationDelay: "200ms" }}>
          <ExamplePrompts
            examples={defaultExamples}
            onSelectExample={handleExampleClick}
            disabled={isGenerating}
          />
        </div>
      </main>

      {/* Settings Dialog */}
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div >
  );
}
