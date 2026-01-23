'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useI18n } from '@/components/providers/i18n-provider';
import type { FinalPromptConstructorOutput, PromptMessage } from '@open-prompt/core';
import { Copy, Check } from 'lucide-react';

interface FinalPromptCardsProps {
    data: FinalPromptConstructorOutput;
}

export function FinalPromptCards({ data }: FinalPromptCardsProps) {
    const { t } = useI18n();
    const [copied, setCopied] = React.useState(false);

    const finalPromptContent = React.useMemo(() => {
        if (!data || !data.finalPrompt) return '';

        return data.finalPrompt.format === 'string'
            ? data.finalPrompt.content
            : (data.finalPrompt as any).messages.map((m: PromptMessage) => `${m.role.toUpperCase()}:\n${m.content}`).join('\n\n');
    }, [data]);

    const handleCopy = async () => {
        if (finalPromptContent) {
            await navigator.clipboard.writeText(finalPromptContent);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!data || !data.finalPrompt) return null;

    return (
        <div className="w-full animate-fade-in" style={{ animationFillMode: 'both' }}>
            <Card className="w-full">
                <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center gap-2">
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700">Final Result</Badge>
                        <span className="text-sm text-muted-foreground ml-2">
                            {data.metadata.language.toUpperCase()} • {data.metadata.styleMode.toUpperCase()}
                        </span>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 lg:px-3 text-muted-foreground hover:text-foreground"
                        onClick={handleCopy}
                    >
                        {copied ? (
                            <>
                                <Check className="mr-2 h-4 w-4 text-green-500" />
                                {t.common.copied}
                            </>
                        ) : (
                            <>
                                <Copy className="mr-2 h-4 w-4" />
                                {t.common.copy}
                            </>
                        )}
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="relative rounded-md bg-muted/50 p-4 font-mono text-sm shadow-sm border border-border/50">
                        <pre className="whitespace-pre-wrap break-words text-foreground/90">
                            {finalPromptContent}
                        </pre>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
