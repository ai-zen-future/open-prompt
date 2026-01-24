"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/i18n-provider";
import { useGenerationStore } from "@/lib/generation-store";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";

const stageIds: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];

export function FlowDiagram() {
  const { t } = useI18n();
  const { stageExecutionStatus, progress } = useGenerationStore();

  const getStageStatus = (stageId: 1 | 2 | 3 | 4) => {
    const status =
      stageExecutionStatus[
        `stage${stageId}` as keyof typeof stageExecutionStatus
      ];
    const hasData =
      progress[`stage${stageId}` as keyof typeof progress] !== null;

    if (status === "completed" || hasData) return "completed";
    if (status === "running") return "in-progress";
    return "pending";
  };

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="mb-6 text-lg font-semibold flex-shrink-0">
        Generation Pipeline
      </h3>

      <div className="relative flex-1">
        {/* Vertical line connecting all stages */}
        <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-border" />

        {/* Stage nodes - use flex to distribute evenly */}
        <div className="h-full flex flex-col justify-between">
          {stageIds.map((stageId) => {
            const status = getStageStatus(stageId);
            const stageLabel =
              t.progress.stages[
                String(stageId) as keyof typeof t.progress.stages
              ];

            return (
              <div key={stageId} className="relative flex items-start gap-4">
                {/* Stage icon/badge */}
                <div
                  className={cn(
                    "relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-300",
                    status === "completed" &&
                      "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400",
                    status === "in-progress" &&
                      "border-primary bg-primary/10 text-primary animate-pulse",
                    status === "pending" &&
                      "border-muted bg-background text-muted-foreground",
                  )}
                >
                  {status === "completed" && (
                    <CheckCircle2 className="h-6 w-6" />
                  )}
                  {status === "in-progress" && (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  )}
                  {status === "pending" && <Circle className="h-6 w-6" />}
                </div>

                {/* Stage label */}
                <div className="flex-1 pt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{stageLabel}</span>
                    {status === "in-progress" && (
                      <span className="text-xs text-primary animate-pulse">
                        {t.progress.inProgress}
                      </span>
                    )}
                    {status === "completed" && (
                      <span className="text-xs text-green-600 dark:text-green-400">
                        ✓ {t.progress.completed}
                      </span>
                    )}
                  </div>
                  {status === "completed" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t.progress.completed}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-auto pt-4 border-t space-y-2 flex-shrink-0">
        <p className="text-xs font-medium text-muted-foreground">
          {t.progress.pending}
        </p>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full border-2 border-muted bg-background" />
            <span className="text-muted-foreground">{t.progress.pending}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full border-2 border-primary bg-primary/10 animate-pulse" />
            <span className="text-muted-foreground">
              {t.progress.inProgress}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full border-2 border-green-500 bg-green-500/10" />
            <span className="text-muted-foreground">
              {t.progress.completed}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
