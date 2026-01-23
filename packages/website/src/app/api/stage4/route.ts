import { NextRequest, NextResponse } from 'next/server';
import { FinalPromptConstructor, OpenAIProvider } from '@open-prompt/core';
import type { PromptIR, FinalPromptConstructorInput } from '@open-prompt/core';

/**
 * Stage 4: Final Prompt Generation API
 * 
 * Takes PromptIR and generates the polished final prompt
 */

interface Stage4RequestBody {
    promptIR: PromptIR;
    settings: {
        apiKey: string;
        baseUrl?: string;
        model?: string;
    };
}

export async function POST(request: NextRequest) {
    try {
        const body: Stage4RequestBody = await request.json();
        const { promptIR, settings } = body;

        // Validate required fields
        if (!promptIR) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required field: promptIR',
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

            // Initialize Final Prompt Constructor
            const constructor = new FinalPromptConstructor(llmClient, model);

            // Construct input for final prompt generation
            // We use 'general' style mode by default, but this could be configurable later
            const constructorInput: FinalPromptConstructorInput = {
                promptIR,
                styleMode: 'general',
                outputFormat: 'string'
            };

            // Generate final prompt
            const result = await constructor.construct(constructorInput);

            return NextResponse.json({
                success: true,
                data: result,
            });
        } catch (error) {
            console.error('Stage 4 (Final Prompt Generation) error:', error);
            return NextResponse.json(
                {
                    success: false,
                    error: `Final prompt generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
                },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error('Stage 4 request parsing error:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Invalid request body',
            },
            { status: 400 }
        );
    }
}
