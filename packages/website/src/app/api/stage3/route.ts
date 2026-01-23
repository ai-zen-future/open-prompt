import { NextRequest, NextResponse } from 'next/server';
import { PromptIRGenerator, OpenAIProvider } from '@open-prompt/core';
import type { IntentClassificationResult, FrameworkSelectorOutput } from '@open-prompt/core';

/**
 * Stage 3: PromptIR Generation API
 * 
 * Takes intent classification result and framework selection result
 * to generate PromptIR combinations
 */

interface Stage3RequestBody {
    userInput: string;
    intentResult: IntentClassificationResult;
    frameworkResult: FrameworkSelectorOutput;
    settings: {
        apiKey: string;
        baseUrl?: string;
        model?: string;
    };
}

export async function POST(request: NextRequest) {
    try {
        const body: Stage3RequestBody = await request.json();
        const { userInput, intentResult, frameworkResult, settings } = body;

        // Validate required fields
        if (!userInput || !intentResult || !frameworkResult) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required fields: userInput, intentResult, and frameworkResult',
                },
                { status: 400 }
            );
        }

        if (!settings?.apiKey) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'API key is required',
                },
                { status: 400 }
            );
        }

        try {
            // Initialize LLM Client
            const llmClient = new OpenAIProvider({
                apiKey: settings.apiKey,
                baseURL: settings.baseUrl,
            });

            const model = settings.model || 'gpt-4o-mini';

            // Initialize PromptIR Generator
            const generator = new PromptIRGenerator(llmClient, model);

            // Generate PromptIR with intent & framework results
            const result = await generator.generate({
                userInput,
                intentResult,
                frameworkResult,
            });

            return NextResponse.json({
                success: true,
                data: result,
            });
        } catch (error) {
            console.error('Stage 3 (PromptIR Generation) error:', error);
            return NextResponse.json(
                {
                    success: false,
                    error: `PromptIR generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
                },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error('Stage 3 request parsing error:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Invalid request body',
            },
            { status: 400 }
        );
    }
}
