"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProgressContainer } from "@/components/progress/progress-container";
import { useI18n } from "@/components/providers/i18n-provider";
import { useSettings } from "@/hooks/use-settings";
import { useToast } from "@/hooks/use-toast";
import { useGenerationStore } from "@/lib/generation-store";
import {
  generateIntentClassification,
  generateFrameworkSelection,
  generatePromptIR,
  generateFinalPrompt,
} from "@/lib/api";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function ProgressPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { apiKey, baseUrl, model } = useSettings();
  const { toast } = useToast();
  const {
    isGenerating,
    progress,
    error,
    startGeneration,
    updateStage1,
    updateStage2,
    updateStage3,
    updateStage4,
    setError,
    setStageStatus,
    selectedIntents,
    selectedFramework,
    reset,
  } = useGenerationStore();

  const [userInput, setUserInput] = useState<string>("");
  const hasStartedRef = useRef(false);

  // Execute Stage 1: Intent Classification
  const executeStage1 = useCallback(
    async (input: string) => {
      if (!apiKey) {
        toast({
          title: "API Key Required",
          description: "Please configure your OpenAI API key in settings",
          variant: "destructive",
        });
        router.push("/");
        return;
      }

      setStageStatus(1, "running");

      try {
        const response = await generateIntentClassification(
          input,
          apiKey,
          baseUrl || undefined,
          model || undefined,
        );

        if (!response.success) {
          throw new Error(response.error || "Stage 1 failed");
        }

        updateStage1(response.data);

        toast({
          title: t.progress.stage1Complete,
          description: t.progress.stage1CompleteDesc,
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error occurred";
        setError(errorMessage);
        toast({
          title: t.progress.stage1Failed,
          description: errorMessage,
          variant: "destructive",
        });
      }
    },
    [
      apiKey,
      baseUrl,
      model,
      router,
      setError,
      setStageStatus,
      toast,
      updateStage1,
    ],
  );

  // Execute Stage 2: Framework Selection with selected intents
  const executeStage2 = useCallback(async () => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenAI API key in settings",
        variant: "destructive",
      });
      return;
    }

    if (selectedIntents.length === 0) {
      toast({
        title: t.progress.selectIntent,
        description: t.progress.selectIntentDesc,
        variant: "destructive",
      });
      return;
    }

    setStageStatus(2, "running");

    try {
      const response = await generateFrameworkSelection(
        userInput,
        selectedIntents,
        apiKey,
        baseUrl || undefined,
        model || undefined,
      );

      if (!response.success) {
        throw new Error(response.error || "Stage 2 failed");
      }

      updateStage2(response.data);

      toast({
        title: t.progress.stage2Complete,
        description: t.progress.stage2CompleteDesc,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      toast({
        title: t.progress.stage2Failed,
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [
    apiKey,
    baseUrl,
    model,
    selectedIntents,
    setError,
    setStageStatus,
    toast,
    updateStage2,
    userInput,
    t.progress.selectIntent,
    t.progress.selectIntentDesc,
    t.progress.stage2Complete,
    t.progress.stage2CompleteDesc,
    t.progress.stage2Failed,
  ]);

  // Execute Stage 3: PromptIR Generation with selected intents + framework
  const executeStage3 = useCallback(async () => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenAI API key in settings",
        variant: "destructive",
      });
      return;
    }

    if (!selectedFramework) {
      toast({
        title: t.progress.selectFramework || "Please Select Framework",
        description:
          t.progress.selectFrameworkDesc ||
          "Please select a framework to continue",
        variant: "destructive",
      });
      return;
    }

    if (!progress.stage1 || !progress.stage2) {
      toast({
        title: "Missing Data",
        description:
          "Intent classification or framework selection data is missing",
        variant: "destructive",
      });
      return;
    }

    setStageStatus(3, "running");

    try {
      // Build filtered filtered intent result with only selected intents
      // We create a synthetic result preserving the structure but only containing selected intents
      const filteredIntentResult = {
        ...progress.stage1,
        categories: [
          {
            category: "Selected Intents",
            description: "Intents selected by user",
            intents: selectedIntents,
          },
        ],
      };

      // Build filtered framework result with only the selected framework
      const filteredFrameworkResult = {
        ...progress.stage2,
        frameworks: [selectedFramework],
      };

      const response = await generatePromptIR(
        userInput,
        filteredIntentResult,
        filteredFrameworkResult,
        apiKey,
        baseUrl || undefined,
        model || undefined,
      );

      if (!response.success) {
        throw new Error(response.error || "Stage 3 failed");
      }

      updateStage3(response.data);

      toast({
        title: t.progress.stage3Complete || "PromptIR Generation Complete",
        description:
          t.progress.stage3CompleteDesc ||
          "PromptIR has been generated successfully",
        variant: "destructive",
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      toast({
        title: t.progress.stage3Failed || "PromptIR Generation Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [
    apiKey,
    baseUrl,
    model,
    progress.stage1,
    progress.stage2,
    selectedFramework,
    setError,
    setStageStatus,
    toast,
    updateStage3,
    userInput,
    t.progress,
  ]);

  // Execute Stage 4: Final Prompt Construction from PromptIR
  const executeStage4 = useCallback(async () => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenAI API key in settings",
        variant: "destructive",
      });
      return;
    }

    if (
      !progress.stage3 ||
      !progress.stage3.combinations ||
      progress.stage3.combinations.length === 0
    ) {
      toast({
        title: "Missing Data",
        description: "PromptIR data is missing. Please complete Stage 3 first.",
        variant: "destructive",
      });
      return;
    }

    setStageStatus(4, "running");

    try {
      // Use the first combination for now
      // In the future, we could allow users to select which PromptIR to use
      const selectedCombination = progress.stage3.combinations[0];
      const promptIR = selectedCombination.promptIR;

      const response = await generateFinalPrompt(
        promptIR,
        userInput,
        apiKey,
        baseUrl || undefined,
        model || undefined,
      );

      if (!response.success) {
        throw new Error(response.error || "Stage 4 failed");
      }

      updateStage4(response.data);

      toast({
        title: "Final Prompt Generated",
        description: "Your final prompt is ready!",
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      console.error("Stage 4 Error:", err);
      setError(errorMessage);
      toast({
        title: "Stage 4 Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [
    apiKey,
    baseUrl,
    model,
    progress.stage3,
    setError,
    setStageStatus,
    toast,
    updateStage4,
    userInput,
  ]);

  // Initialize on page load
  useEffect(() => {
    // Get user input from sessionStorage
    const input = sessionStorage.getItem("userInput");
    if (input) {
      setUserInput(input);
      setUserInput(input);
      // Auto-start Stage 1 when page loads (only once)
      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        startGeneration();
        executeStage1(input);
      }
    } else {
      // No input found, redirect to home
      router.push("/");
    }

    // Cleanup on unmount
    return () => {
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoBack = () => {
    reset();
    router.push("/");
  };

  const handleRegenerate = () => {
    if (userInput) {
      reset();
      hasStartedRef.current = false;
      sessionStorage.setItem("userInput", userInput);
      // Trigger re-run by updating hasStarted
      setTimeout(() => {
        hasStartedRef.current = true;
        startGeneration();
        executeStage1(userInput);
      }, 0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleGoBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </div>
          <h1 className="text-lg font-semibold">{t.progress.title}</h1>
          <div className="w-20">
            {!isGenerating && progress.stage1 && (
              <Button variant="outline" size="sm" onClick={handleRegenerate}>
                Regenerate
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-6xl px-4 py-8">
        {isGenerating && (
          <div className="mb-6 flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <p className="text-sm">{t.progress.processing}</p>
          </div>
        )}

        {!isGenerating && error && (
          <div className="mb-6">
            <Button variant="outline" onClick={handleRegenerate}>
              {t.progress.retry}
            </Button>
          </div>
        )}

        <ProgressContainer
          userInput={userInput}
          onProceedToStage2={executeStage2}
          onProceedToStage3={executeStage3}
          onProceedToStage4={executeStage4}
        />
      </main>
    </div>
  );
}
