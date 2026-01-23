import { NextRequest, NextResponse } from 'next/server';
import {
    OpenAIProvider,
    IntentClassifier,
} from '@open-prompt/core';

/**
 * Stage 1: Intent Classification API
 * Analyzes user input to identify underlying intents
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { userInput, settings } = body;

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

        // Run Intent Classification
        const intentClassifier = new IntentClassifier(llmClient, model);
        const result = await intentClassifier.classify({ userInput });

        if (!result.isValid) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Invalid input: ${(result as any).reason}`,
                    data: result,
                },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error('Stage 1 (Intent Classification) error:', error);
        return NextResponse.json(
            {
                success: false,
                error: `Intent classification failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
            { status: 500 }
        );
    }
}
