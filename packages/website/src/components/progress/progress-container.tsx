"use client";

import { useGenerationStore } from "@/lib/generation-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlowDiagram } from "./flow-diagram";
import { IntentCards } from "./intent-cards";
import { FrameworkCards } from "./framework-cards";
import { PromptIRCards } from "./promptir-cards";
import { FinalPromptCards } from "./final-prompt-cards";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";

interface ProgressContainerProps {
  userInput: string;
  onProceedToStage2?: () => void;
  onProceedToStage3?: () => void;
  onProceedToStage4?: () => void;
}

export function ProgressContainer({
  userInput,
  onProceedToStage2,
  onProceedToStage3,
  onProceedToStage4,
}: ProgressContainerProps) {
  const { t } = useI18n();
  const {
    progress,
    error,
    viewingStep,
    setViewingStep,
    stageExecutionStatus,
    getMaxCompletedStep,
    selectedIntents,
  } = useGenerationStore();

  const maxCompletedStep = getMaxCompletedStep();

  // Get current step status
  const currentStepStatus =
    stageExecutionStatus[
      `stage${viewingStep}` as keyof typeof stageExecutionStatus
    ];
  const isCurrentStepRunning = currentStepStatus === "running";
  const isCurrentStepCompleted = currentStepStatus === "completed";

  // Navigation handlers
  const canGoPrev =
    viewingStep > 1 &&
    stageExecutionStatus[
      `stage${viewingStep - 1}` as keyof typeof stageExecutionStatus
    ] === "completed";
  const canGoNext = viewingStep < maxCompletedStep;

  const handlePrev = () => {
    if (canGoPrev) {
      setViewingStep((viewingStep - 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setViewingStep((viewingStep + 1) as 1 | 2 | 3 | 4);
    }
  };

  // Stage titles - use i18n
  const stageTitles: Record<number, string> = {
    1: t.progress.stages["1"],
    2: t.progress.stages["2"],
    3: t.progress.stages["3"],
    4: t.progress.stages["4"],
  };

  // Render current step content
  const renderStepContent = () => {
    // Loading state for current step
    // Also show loading if we are at step 1 and status is idle (initial load)
    if (
      isCurrentStepRunning ||
      (viewingStep === 1 && currentStepStatus === "idle")
    ) {
      return (
        <Card className="w-full">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
            <p className="text-lg font-semibold">{t.common.processing}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t.common.executing.replace("{stage}", stageTitles[viewingStep])}
            </p>
          </CardContent>
        </Card>
      );
    }

    // Step 1: Intent Classification
    if (viewingStep === 1 && progress.stage1) {
      const isSelectable = stageExecutionStatus.stage2 === "idle"; // Only selectable if stage 2 hasn't started
      return (
        <Card className="w-full overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Step 1</Badge>
              <CardTitle className="text-lg">{stageTitles[1]}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <IntentCards
              data={progress.stage1}
              selectable={isSelectable}
              onProceed={onProceedToStage2}
            />
          </CardContent>
        </Card>
      );
    }

    // Step 2: Framework Selection
    if (viewingStep === 2 && progress.stage2) {
      const isSelectable = stageExecutionStatus.stage3 === "idle"; // Only selectable if stage 3 hasn't started
      return (
        <Card className="w-full overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Step 2</Badge>
              <CardTitle className="text-lg">{stageTitles[2]}</CardTitle>
            </div>
            {selectedIntents.length > 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                {t.common.basedOnIntents.replace(
                  "{count}",
                  String(selectedIntents.length),
                )}
              </p>
            )}
          </CardHeader>
          <CardContent>
            <FrameworkCards
              data={progress.stage2}
              selectable={isSelectable}
              onProceed={onProceedToStage3}
            />
          </CardContent>
        </Card>
      );
    }

    // Step 3: PromptIR Generation
    if (viewingStep === 3 && progress.stage3) {
      return (
        <Card className="w-full overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Step 3</Badge>
              <CardTitle className="text-lg">{stageTitles[3]}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <PromptIRCards data={progress.stage3} />
            {stageExecutionStatus.stage4 === "idle" && onProceedToStage4 && (
              <div className="mt-6 flex justify-end">
                <Button onClick={onProceedToStage4} className="gap-2">
                  {t.common.generateFinalPrompt || "Generate Final Prompt"}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      );
    }

    // Step 4: Final Prompt
    if (viewingStep === 4 && progress.stage4) {
      return (
        <Card className="w-full overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Step 4</Badge>
              <CardTitle className="text-lg">{stageTitles[4]}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <FinalPromptCards data={progress.stage4} />
          </CardContent>
        </Card>
      );
    }

    // Empty state - waiting for data
    if (
      !isCurrentStepRunning &&
      !progress[`stage${viewingStep}` as keyof typeof progress]
    ) {
      return (
        <Card className="w-full">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-lg font-semibold">{t.common.waiting}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t.common.notStarted.replace("{stage}", stageTitles[viewingStep])}
            </p>
          </CardContent>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-4 items-start relative">
      {/* Left: Flow Diagram - 1/4 width, 50% screen height sticky */}
      <div className="order-2 lg:order-1 lg:col-span-1 min-w-0 sticky top-24 h-[50vh]">
        <FlowDiagram />
      </div>

      {/* Right: Current Step Card with Navigation - 3/4 width */}
      <div className="order-1 lg:order-2 lg:col-span-3 min-w-0 w-full flex flex-col">
        {/* User Input Display */}
        <Card className="mb-6 w-full">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-1">
              {t.common.yourPrompt}
            </p>
            <p className="text-base break-words">{userInput}</p>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="mb-6 border-destructive bg-destructive/10 w-full">
            <CardContent className="pt-6">
              <p className="text-sm font-semibold text-destructive mb-1">
                {t.common.error}
              </p>
              <p className="text-sm text-destructive/80 break-words">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Current Step Content */}
        <div className="flex-1">{renderStepContent()}</div>

        {/* Navigation Footer */}
        {(isCurrentStepCompleted || maxCompletedStep > 1) && (
          <div className="flex justify-between items-center mt-6 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={!canGoPrev}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              {t.common.previous}
            </Button>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                {t.common.step.replace("{step}", String(viewingStep))}
              </span>
              <span>
                {t.common.of.replace("{total}", String(maxCompletedStep))}
              </span>
            </div>

            <Button
              variant="outline"
              onClick={handleNext}
              disabled={!canGoNext}
              className="flex items-center gap-2"
            >
              {t.common.next}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
