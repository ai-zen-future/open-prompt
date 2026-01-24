"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/i18n-provider";

interface ExamplePrompt {
  id: string;
  text: string;
  icon?: React.ReactNode;
  category?: string;
}

interface ExamplePromptsProps {
  examples: ExamplePrompt[];
  onSelectExample: (text: string) => void;
  disabled?: boolean;
}

export function ExamplePrompts({
  examples,
  onSelectExample,
  disabled = false,
}: ExamplePromptsProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">{t.home.examples.title}</h3>

      <div className="grid gap-3 sm:grid-cols-2">
        {examples.map((example, index) => (
          <Card
            key={example.id}
            className={cn(
              "group cursor-pointer transition-all duration-200",
              "hover:shadow-lg hover:scale-[1.02] hover:border-primary/50",
              "animate-fade-in",
              "select-none",
              disabled && "cursor-not-allowed opacity-50",
            )}
            style={{
              animationDelay: `${index * 100}ms`,
              animationFillMode: "both",
            }}
            onClick={() => !disabled && onSelectExample(example.text)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start gap-3">
                {example.icon && (
                  <div className="mt-1 flex-shrink-0 text-primary">
                    {example.icon}
                  </div>
                )}
                <div className="flex-1 space-y-1">
                  {example.category && (
                    <p className="text-xs font-medium text-muted-foreground uppercase">
                      {t.home.examples.categories[example.category.split(".")[2] as keyof typeof t.home.examples.categories]}
                    </p>
                  )}
                  <CardTitle className="text-base leading-snug">
                    {example.text}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              <div
                className={cn(
                  "flex items-center gap-2 text-xs text-muted-foreground",
                  "opacity-0 transition-opacity duration-200",
                  "group-hover:opacity-100",
                )}
              >
                <span className="text-primary">{t.common.clickToUse}</span>
                <span>→</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hint text */}
      <p className="text-sm text-muted-foreground">
        {t.common.selectExampleOrWrite}
      </p>
    </div>
  );
}

// Default examples with icons
import { FileText, Code, BarChart, Bug } from "lucide-react";

export const defaultExamples: ExamplePrompt[] = [
  {
    id: "seo",
    text: "Generate a SEO article EEAT evaluation score prompt",
    category: "examples.categories.content",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    id: "docs",
    text: "Create API documentation for a REST endpoint",
    category: "examples.categories.documentation",
    icon: <Code className="h-5 w-5" />,
  },
  {
    id: "analysis",
    text: "Analyze user behavior data for e-commerce",
    category: "examples.categories.analysis",
    icon: <BarChart className="h-5 w-5" />,
  },
  {
    id: "debug",
    text: "Help debug a React performance issue",
    category: "examples.categories.debugging",
    icon: <Bug className="h-5 w-5" />,
  },
];
