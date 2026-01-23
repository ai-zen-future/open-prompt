import { NextRequest, NextResponse } from 'next/server';
import {
    OpenAIProvider,
    StructureFrameworkSelector,
} from '@open-prompt/core';

/**
 * Stage 2: Framework Selection API
 * Selects optimal thinking frameworks based on user-selected intents
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { userInput, intents, settings } = body;

        // Validate request
        if (!userInput || typeof userInput !== 'string') {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Invalid user input',
                },
                { status: 400 }
            );
        }

        if (!intents || !Array.isArray(intents) || intents.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'At least one intent is required',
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
                { status: 401 }
            );
        }

        // Initialize LLM client
        const llmClient = new OpenAIProvider({
            apiKey: settings.apiKey,
            baseURL: settings.baseUrl,
        });

        const model = settings.model || 'gpt-4o-mini';

        // Run Framework Selection
        const frameworkSelector = new StructureFrameworkSelector(llmClient, model);
        const result = await frameworkSelector.select({
            userInput,
            intents,
        });

        return NextResponse.json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error('Stage 2 (Framework Selection) error:', error);
        return NextResponse.json(
            {
                success: false,
                error: `Framework selection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
            { status: 500 }
        );
    }
}
