"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { copyToClipboard } from "@/lib/utils";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { IntentCards } from "./intent-cards";

interface StageCardProps {
  title: string;
  stageNumber: 1 | 2 | 3 | 4;
  data: any;
  delay?: number;
}

export function StageCard({
  title,
  stageNumber,
  data,
  delay = 0,
}: StageCardProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const handleCopy = async () => {
    const json = JSON.stringify(data, null, 2);
    const success = await copyToClipboard(json);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!data) {
    return null;
  }

  // Special rendering for Intent Classification stage
  const isIntentClassification =
    stageNumber === 1 && data?.isValid === true && data?.categories;

  return (
    <div
      className="w-full min-w-0 animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <Card className="w-full overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Stage {stageNumber}</Badge>
              <CardTitle className="text-lg">{title}</CardTitle>
            </div>
            <div className="flex items-center gap-1">
              {!isIntentClassification && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8 w-8 p-0"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpanded(!expanded)}
                className="h-8 w-8 p-0"
              >
                {expanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>

        {expanded && (
          <CardContent className="w-full overflow-x-hidden">
            {isIntentClassification ? (
              <IntentCards data={data} delay={0} />
            ) : (
              <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                <pre className="text-sm">
                  <code>{JSON.stringify(data, null, 2)}</code>
                </pre>
              </ScrollArea>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}

interface StageCardListProps {
  progress: {
    stage1: any;
    stage2: any;
    stage3: any;
    stage4: any;
  };
}

export function StageCardList({ progress }: StageCardListProps) {
  const stages = [
    { id: 1, title: "Intent Classification", data: progress.stage1 },
    { id: 2, title: "Framework Selection", data: progress.stage2 },
    { id: 3, title: "PromptIR Generation", data: progress.stage3 },
    { id: 4, title: "Final Prompt Construction", data: progress.stage4 },
  ];

  return (
    <div className="space-y-4">
      {stages.map((stage, index) => {
        if (!stage.data) return null;

        return (
          <StageCard
            key={stage.id}
            title={stage.title}
            stageNumber={stage.id as 1 | 2 | 3 | 4}
            data={stage.data}
            delay={index * 200}
          />
        );
      })}
    </div>
  );
}
