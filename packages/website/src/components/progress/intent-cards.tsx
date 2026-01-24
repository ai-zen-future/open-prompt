"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGenerationStore } from "@/lib/generation-store";
import { Check } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";

interface IntentInstance {
  intentType: string;
  reasoning: string;
  confidence: number;
  suggestedPromptDirection?: string;
}

interface IntentCategory {
  category: string;
  description: string;
  intents: IntentInstance[];
}

interface IntentClassificationResult {
  isValid: true;
  categories: IntentCategory[];
  summary: string;
  timestamp: number;
}

interface IntentCardsProps {
  data: IntentClassificationResult;
  delay?: number;
  selectable?: boolean;
  onProceed?: () => void;
}

// Color palette for categories - consistent colors for same categories
const CATEGORY_COLORS = [
  "bg-blue-500/10 text-blue-700 border-blue-500/30 hover:bg-blue-500/20",
  "bg-green-500/10 text-green-700 border-green-500/30 hover:bg-green-500/20",
  "bg-purple-500/10 text-purple-700 border-purple-500/30 hover:bg-purple-500/20",
  "bg-orange-500/10 text-orange-700 border-orange-500/30 hover:bg-orange-500/20",
  "bg-pink-500/10 text-pink-700 border-pink-500/30 hover:bg-pink-500/20",
  "bg-cyan-500/10 text-cyan-700 border-cyan-500/30 hover:bg-cyan-500/20",
  "bg-yellow-500/10 text-yellow-700 border-yellow-500/30 hover:bg-yellow-500/20",
  "bg-indigo-500/10 text-indigo-700 border-indigo-500/30 hover:bg-indigo-500/20",
];

// Get consistent color for a category based on its name
function getCategoryColor(category: string): string {
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % CATEGORY_COLORS.length;
  return CATEGORY_COLORS[index];
}

// Individual Intent Card
function IntentCard({
  intent,
  categoryName,
  delay,
  selectable = false,
  isSelected = false,
  onToggle,
}: {
  intent: IntentInstance;
  categoryName: string;
  delay: number;
  selectable?: boolean;
  isSelected?: boolean;
  onToggle?: () => void;
}) {
  const { t } = useI18n();

  const handleCardClick = () => {
    if (selectable && onToggle) {
      onToggle();
    }
  };

  return (
    <div
      className="min-w-0 animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <Card
        className={cn(
          "h-[320px] w-full flex flex-col overflow-hidden transition-all border-2",
          selectable && "cursor-pointer hover:shadow-md hover:border-blue-300",
          isSelected ? "border-blue-400 shadow-lg" : "border-border",
        )}
        onClick={handleCardClick}
      >
        <CardHeader className="pb-3 relative flex-shrink-0">
          {/* Category Badge  */}
          <div className="mb-2">
            <Badge className={cn("text-xs", getCategoryColor(categoryName))}>
              {categoryName}
            </Badge>
          </div>

          {/* Intent Type Title */}
          <h4 className="text-base font-semibold leading-tight pr-12">
            {intent.intentType}
          </h4>

          {/* Confidence Badge*/}
          <div className="absolute top-4 right-4" title={t.common.confidence}>
            <div className="relative">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shadow-sm",
                  intent.confidence >= 0.9
                    ? "bg-green-500"
                    : intent.confidence >= 0.8
                      ? "bg-yellow-500"
                      : "bg-gray-500",
                )}
              >
                <span className="text-white text-xs font-bold">
                  {intent.confidence.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Reasoning Content with fixed height Scroll */}
          <ScrollArea className="h-[140px] pr-4 scrollbar-thin">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {intent.reasoning}
            </p>
          </ScrollArea>

          {/* selected box */}
          {selectable && (
            <div className="mt-4 pt-3 border-t flex items-center justify-start">
              <div
                className={cn(
                  "w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer",
                  isSelected
                    ? "bg-primary border-primary"
                    : "bg-background border-muted-foreground/30 hover:border-primary/50",
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle?.();
                }}
              >
                {isSelected && (
                  <Check className="w-3 h-3 text-primary-foreground" />
                )}
              </div>
              <span className="ml-2 text-sm text-muted-foreground">
                {isSelected ? t.common.selected : t.common.clickToSelect}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Main IntentCards Container
export function IntentCards({
  data,
  delay = 0,
  selectable = false,
  onProceed,
}: IntentCardsProps) {
  const { t } = useI18n();
  const { selectedIntents, toggleIntentSelection } = useGenerationStore();

  // Flatten all intents from all categories
  const allIntents = React.useMemo(() => {
    const flattened: Array<{
      intent: IntentInstance;
      categoryName: string;
    }> = [];

    data.categories.forEach((category) => {
      category.intents.forEach((intent) => {
        flattened.push({
          intent,
          categoryName: category.category,
        });
      });
    });

    return flattened;
  }, [data]);

  // Check if an intent is selected
  const isIntentSelected = (intent: IntentInstance) => {
    return selectedIntents.some(
      (i) =>
        i.intentType === intent.intentType && i.reasoning === intent.reasoning,
    );
  };

  if (!data.isValid || allIntents.length === 0) {
    return null;
  }

  return (
    <div
      className="w-full space-y-4 animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      {/* Summary Section - Maintains consistent styling with cards */}
      {data.summary && (
        <Card className="w-full">
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">{data.summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Intent Cards Grid */}
      <div className="w-full max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {allIntents.map((item, index) => (
            <IntentCard
              key={`${item.categoryName}-${item.intent.intentType}-${index}`}
              intent={item.intent}
              categoryName={item.categoryName}
              delay={delay + index * 100}
              selectable={selectable}
              isSelected={isIntentSelected(item.intent)}
              onToggle={() => toggleIntentSelection(item.intent)}
            />
          ))}
        </div>
      </div>

      {/* Proceed Button */}
      {selectable && (
        <div className="flex justify-end pt-4 border-t">
          <Button
            onClick={onProceed}
            disabled={selectedIntents.length === 0}
            className="min-w-[200px]"
          >
            {t.common.proceedWithSelected.replace(
              "{count}",
              String(selectedIntents.length),
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
