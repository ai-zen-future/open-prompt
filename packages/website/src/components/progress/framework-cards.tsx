'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useI18n } from '@/components/providers/i18n-provider';
import { useGenerationStore } from '@/lib/generation-store';
import { Check } from 'lucide-react';
import type { FrameworkSelection } from '@open-prompt/core';

interface FrameworkSelectorOutput {
    frameworks: FrameworkSelection[];
    overallReasoning: string;
    frameworkSuggestions?: string[];
    timestamp: number;
}

interface FrameworkCardsProps {
    data: FrameworkSelectorOutput;
    delay?: number;
    selectable?: boolean;
    onProceed?: () => void;
}

// Color palette for framework types
const TYPE_COLORS: Record<string, string> = {
    existing: 'bg-green-500/10 text-green-700 border-green-500/30',
    hybrid: 'bg-purple-500/10 text-purple-700 border-purple-500/30',
    custom: 'bg-orange-500/10 text-orange-700 border-orange-500/30',
};

// Get type color with fallback
function getTypeColor(type: string): string {
    return TYPE_COLORS[type] || 'bg-gray-500/10 text-gray-700 border-gray-500/30';
}

// Individual Framework Card
function FrameworkCard({
    framework,
    delay,
    index,
    selectable = false,
    isSelected = false,
    onSelect,
}: {
    framework: FrameworkSelection;
    delay: number;
    index: number;
    selectable?: boolean;
    isSelected?: boolean;
    onSelect?: () => void;
}) {
    const { t } = useI18n();
    const [showTemplate, setShowTemplate] = React.useState(false);

    const handleCardClick = () => {
        if (selectable && onSelect) {
            onSelect();
        }
    };

    return (
        <div
            className="min-w-0 animate-fade-in"
            style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
        >
            <Card
                className={cn(
                    'w-full flex flex-col overflow-hidden transition-all border-2',
                    selectable && 'cursor-pointer hover:shadow-md hover:border-blue-300',
                    isSelected
                        ? 'border-blue-400 shadow-lg'
                        : 'border-border'
                )}
                onClick={handleCardClick}
            >
                <CardHeader className="pb-3 relative">
                    {/* Rank Badge */}
                    <div className="absolute top-4 left-4">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm">
                            <span className="text-primary-foreground text-sm font-bold">
                                {index + 1}
                            </span>
                        </div>
                    </div>

                    {/* Type Badge */}
                    <div className="ml-12 mb-2">
                        <Badge className={cn('text-xs', getTypeColor(framework.type))}>
                            {framework.type}
                        </Badge>
                    </div>

                    {/* Framework Name */}
                    <h4 className="text-lg font-semibold leading-tight ml-12 pr-14">
                        {framework.name}
                    </h4>

                    {/* Match Score Badge */}
                    <div className="absolute top-4 right-4" title={t.common.confidence}>
                        <div className="relative">
                            <div className={cn(
                                'w-12 h-12 rounded-full flex items-center justify-center shadow-sm',
                                framework.matchScore >= 0.9 ? 'bg-green-500' :
                                    framework.matchScore >= 0.8 ? 'bg-yellow-500' : 'bg-gray-500'
                            )}>
                                <span className="text-white text-sm font-bold">
                                    {framework.matchScore.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col min-h-0 space-y-3">
                    {/* Description */}
                    <div>
                        <p className="text-sm font-medium text-foreground mb-1">{t.common.description}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {framework.description}
                        </p>
                    </div>

                    {/* Match Reasoning */}
                    <div>
                        <p className="text-sm font-medium text-foreground mb-1">{t.common.matchReasoning}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {framework.matchReasoning}
                        </p>
                    </div>

                    {/* Application Hint */}
                    {framework.applicationHint && (
                        <div>
                            <p className="text-sm font-medium text-foreground mb-1">{t.common.applicationHint}</p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {framework.applicationHint}
                            </p>
                        </div>
                    )}

                    {/* Template (collapsible) */}
                    {framework.template && (
                        <div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowTemplate(!showTemplate);
                                }}
                                className="text-sm font-medium text-primary hover:underline mb-1 flex items-center gap-1"
                            >
                                {showTemplate ? t.common.hideTemplate : t.common.viewTemplate}
                                <span className="text-xs">{showTemplate ? '▲' : '▼'}</span>
                            </button>
                            {showTemplate && (
                                <ScrollArea className="h-[200px] rounded-md border p-3 bg-muted/30 scrollbar-thin">
                                    <pre className="text-xs whitespace-pre-wrap">
                                        {framework.template}
                                    </pre>
                                </ScrollArea>
                            )}
                        </div>
                    )}

                    {/* Selection checkbox at bottom */}
                    {selectable && (
                        <div className="mt-4 pt-3 border-t flex items-center justify-start">
                            <div
                                className={cn(
                                    'w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer',
                                    isSelected
                                        ? 'bg-primary border-primary'
                                        : 'bg-background border-muted-foreground/30 hover:border-primary/50'
                                )}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect?.();
                                }}
                            >
                                {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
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

// Main FrameworkCards Container
export function FrameworkCards({ data, delay = 0, selectable = false, onProceed }: FrameworkCardsProps) {
    const { t } = useI18n();
    const { selectedFramework, setSelectedFramework } = useGenerationStore();

    // Check if a framework is selected
    const isFrameworkSelected = (framework: FrameworkSelection) => {
        return selectedFramework?.name === framework.name &&
            selectedFramework?.type === framework.type;
    };

    // Handle framework selection (single select - radio style)
    const handleSelectFramework = (framework: FrameworkSelection) => {
        if (isFrameworkSelected(framework)) {
            setSelectedFramework(null); // Deselect if already selected
        } else {
            setSelectedFramework(framework);
        }
    };

    if (!data.frameworks || data.frameworks.length === 0) {
        return null;
    }

    return (
        <div className="w-full space-y-4 animate-fade-in" style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}>
            {/* Overall Reasoning - wrapped in Card for consistent styling */}
            {data.overallReasoning && (
                <Card className="w-full">
                    <CardContent className="py-4">
                        <p className="text-sm font-medium text-foreground mb-1">{t.common.overallAnalysis}</p>
                        <p className="text-sm text-muted-foreground">{data.overallReasoning}</p>
                    </CardContent>
                </Card>
            )}

            {/* Framework Suggestions - wrapped in Card for consistent styling */}
            {data.frameworkSuggestions && data.frameworkSuggestions.length > 0 && (
                <Card className="w-full">
                    <CardContent className="py-4">
                        <p className="text-sm font-medium text-foreground mb-2">{t.common.suggestions}</p>
                        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            {data.frameworkSuggestions.map((suggestion, index) => (
                                <li key={index}>{suggestion}</li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}

            {/* Framework Cards */}
            <div className="w-full space-y-4">
                {data.frameworks.map((framework, index) => (
                    <FrameworkCard
                        key={`${framework.name}-${index}`}
                        framework={framework}
                        delay={delay + index * 150}
                        index={index}
                        selectable={selectable}
                        isSelected={isFrameworkSelected(framework)}
                        onSelect={() => handleSelectFramework(framework)}
                    />
                ))}
            </div>

            {/* Proceed Button */}
            {selectable && (
                <div className="flex justify-end pt-4 border-t">
                    <Button
                        onClick={onProceed}
                        disabled={!selectedFramework}
                        className="min-w-[200px]"
                    >
                        {t.common.proceedWithSelected.replace('{count}', selectedFramework ? '1' : '0')}
                    </Button>
                </div>
            )}
        </div>
    );
}
