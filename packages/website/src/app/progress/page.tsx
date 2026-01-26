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
import { Loader2, Sparkles } from "lucide-react";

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
  const [targetLanguage, setTargetLanguage] = useState<string | undefined>(
    undefined,
  );
  const hasStartedRef = useRef(false);

  // Execute Stage 1: Intent Classification
  const executeStage1 = useCallback(
    async (input: string, language?: string) => {
      if (!apiKey) {
        toast({
          title: t.common.apiKeyRequired,
          description: t.common.apiKeyRequiredDesc,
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
          language,
        );

        if (!response.success) {
          throw new Error(response.error || t.common.stageFailed.replace("{stage}", "1"));
        }

        updateStage1(response.data);

        toast({
          title: t.progress.stage1Complete,
          description: t.progress.stage1CompleteDesc,
        });
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : t.common.unknownError;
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
      t.common,
      t.progress,
    ],
  );

  // Execute Stage 2: Framework Selection with selected intents
  const executeStage2 = useCallback(async () => {
    if (!apiKey) {
      toast({
        title: t.common.apiKeyRequired,
        description: t.common.apiKeyRequiredDesc,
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
        targetLanguage,
      );

      if (!response.success) {
        throw new Error(response.error || t.common.stageFailed.replace("{stage}", "2"));
      }

      updateStage2(response.data);

      toast({
        title: t.progress.stage2Complete,
        description: t.progress.stage2CompleteDesc,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : t.common.unknownError;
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
    t.common,
    t.progress.selectIntent,
    t.progress.selectIntentDesc,
    t.progress.stage2Complete,
    t.progress.stage2CompleteDesc,
    t.progress.stage2Failed,
    targetLanguage,
  ]);

  // Execute Stage 3: PromptIR Generation with selected intents + framework
  const executeStage3 = useCallback(async () => {
    if (!apiKey) {
      toast({
        title: t.common.apiKeyRequired,
        description: t.common.apiKeyRequiredDesc,
        variant: "destructive",
      });
      return;
    }

    if (!selectedFramework) {
      toast({
        title: t.progress.selectFramework || t.common.stageFailed.replace("{stage}", "3"),
        description:
          t.progress.selectFrameworkDesc ||
          t.common.missingDataDesc.replace("{data}", "Framework").replace("{instruction}", "Please select a framework to continue"),
        variant: "destructive",
      });
      return;
    }

    if (!progress.stage1 || !progress.stage2) {
      toast({
        title: t.common.missingData,
        description:
          t.common.missingDataDesc.replace("{data}", "Intent classification or framework selection").replace("{instruction}", ""),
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
            category: t.common.selectedIntents,
            description: t.common.selectedIntentsDesc,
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
        targetLanguage,
      );

      if (!response.success) {
        throw new Error(response.error || t.common.stageFailed.replace("{stage}", "3"));
      }

      updateStage3(response.data);

      toast({
        title: t.progress.stage3Complete || t.common.finalPromptGenerated,
        description:
          t.progress.stage3CompleteDesc ||
          t.common.finalPromptReady,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : t.common.unknownError;
      setError(errorMessage);
      toast({
        title: t.progress.stage3Failed || t.common.stageFailed.replace("{stage}", "3"),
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
    t.common,
    t.progress,
    targetLanguage,
  ]);

  // Execute Stage 4: Final Prompt Construction from PromptIR
  const executeStage4 = useCallback(async () => {
    if (!apiKey) {
      toast({
        title: t.common.apiKeyRequired,
        description: t.common.apiKeyRequiredDesc,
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
        title: t.common.missingData,
        description: t.common.missingDataDesc
          .replace("{data}", "PromptIR")
          .replace("{instruction}", "Please complete Stage 3 first."),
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
        { languageOverride: targetLanguage },
      );

      if (!response.success) {
        throw new Error(response.error || t.common.stageFailed.replace("{stage}", "4"));
      }

      updateStage4(response.data);

      toast({
        title: t.common.finalPromptGenerated,
        description: t.common.finalPromptReady,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : t.common.unknownError;
      console.error("Stage 4 Error:", err);
      setError(errorMessage);
      toast({
        title: t.common.stageFailed.replace("{stage}", "4"),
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
    t.common,
    targetLanguage,
  ]);

  // Initialize on page load
  useEffect(() => {
    // Get user input from sessionStorage
    const input = sessionStorage.getItem("userInput");
    if (input) {
      setUserInput(input);
      setUserInput(input);
      // Get target language
      const language = sessionStorage.getItem("targetLanguage") || undefined;
      setTargetLanguage(language);

      // Auto-start Stage 1 when page loads (only once)
      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        startGeneration();
        executeStage1(input, language);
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
        executeStage1(userInput, targetLanguage);
      }, 0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <button
            type="button"
            onClick={handleGoBack}
            className="flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label={t.home.title}
            title={t.home.title}
          >
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">{t.home.title}</span>
          </button>
          <h1 className="text-lg font-semibold">{t.progress.title}</h1>
          <div className="w-20">
            {!isGenerating && progress.stage1 && (
              <Button variant="outline" size="sm" onClick={handleRegenerate}>
                {t.common.regenerate}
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
