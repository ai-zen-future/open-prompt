'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useI18n } from '@/components/providers/i18n-provider';
import type { PromptIRGenerationOutput, PromptIRForCombination } from '@open-prompt/core';

interface PromptIRCardsProps {
    data: PromptIRGenerationOutput;
    delay?: number;
}

// Individual PromptIR Card
function PromptIRCard({
    combination,
    delay,
    index,
}: {
    combination: PromptIRForCombination;
    delay: number;
    index: number;
}) {
    return (
        <div
            className="min-w-0 animate-fade-in"
            style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
        >
            <Card className="w-full flex flex-col overflow-hidden border-2 border-border hover:shadow-md transition-shadow">
                <CardHeader className="pb-3 relative">
                    {/* Rank Badge */}
                    <div className="absolute top-4 left-4">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm">
                            <span className="text-primary-foreground text-sm font-bold">
                                {index + 1}
                            </span>
                        </div>
                    </div>

                    {/* Combination Label */}
                    <div className="ml-12">
                        <h4 className="text-base font-semibold leading-tight">
                            {combination.combination.combinationLabel}
                        </h4>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col min-h-0 space-y-4">
                    {/* Generation Reasoning */}
                    <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Generation Reasoning</p>
                        <p className="text-sm text-foreground">{combination.generationReasoning}</p>
                    </div>

                    {/* PromptIR JSON Display */}
                    <div className="flex-1">
                        <p className="text-xs font-medium text-muted-foreground mb-2">PromptIR Structure</p>
                        <ScrollArea className="h-[400px] border rounded-lg bg-muted/30 p-4 scrollbar-thin">
                            <pre className="text-sm whitespace-pre-wrap font-mono text-xs">
                                {JSON.stringify(combination.promptIR, null, 2)}
                            </pre>
                        </ScrollArea>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// Main PromptIRCards Container
export function PromptIRCards({ data, delay = 0 }: PromptIRCardsProps) {
    const { t } = useI18n();

    if (!data.combinations || data.combinations.length === 0) {
        return null;
    }

    return (
        <div className="w-full space-y-4 animate-fade-in" style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}>
            {/* Summary Card */}
            <Card className="w-full">
                <CardContent className="py-4">
                    <p className="text-sm text-muted-foreground">
                        {t.common.promptirCombinations.replace('{count}', String(data.combinations.length))}
                    </p>
                </CardContent>
            </Card>

            {/* PromptIR Cards */}
            <div className="w-full space-y-4">
                {data.combinations.map((combination, index) => (
                    <PromptIRCard
                        key={`${combination.combination.combinationLabel}-${index}`}
                        combination={combination}
                        delay={delay + index * 150}
                        index={index}
                    />
                ))}
            </div>
        </div>
    );
}
