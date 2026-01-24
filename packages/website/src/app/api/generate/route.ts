import { NextRequest, NextResponse } from "next/server";
import {
  OpenAIProvider,
  IntentClassifier,
  StructureFrameworkSelector,
  PromptIRGenerator,
  FinalPromptConstructor,
} from "@open-prompt/core";
import type {
  GenerationRequest,
  GenerationResponse,
} from "@/types/generation.types";

/**
 * Main generation endpoint
 * Implements the 4-layer prompt generation pipeline
 *
 * Pipeline:
 * Layer 1: Intent Classification
 * Layer 2: Framework Selection
 * Layer 3: PromptIR Generation
 * Layer 4: Final Prompt Construction
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now();

  try {
    // Parse and validate request
    const request: GenerationRequest = await req.json();

    // Validate request format
    if (!request.userInput || typeof request.userInput !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid user input",
          timestamp: Date.now(),
        },
        { status: 400 },
      );
    }

    if (!request.settings?.apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "API key is required",
          timestamp: Date.now(),
        },
        { status: 401 },
      );
    }

    const { userInput, settings, options = {} } = request;

    // Initialize LLM client
    const llmClient = new OpenAIProvider({
      apiKey: settings.apiKey,
      baseURL: settings.baseUrl,
    });

    const model = settings.model || "gpt-4o-mini";

    // ============================================================================
    // Layer 1: Intent Classification
    // ============================================================================
    let layer1Result: any;
    try {
      const intentClassifier = new IntentClassifier(llmClient, model);
      layer1Result = await intentClassifier.classify({ userInput });

      if (!layer1Result.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid input: ${layer1Result.reason}`,
            timestamp: Date.now(),
          },
          { status: 400 },
        );
      }
    } catch (error) {
      console.error("Layer 1 (Intent Classification) error:", error);
      return NextResponse.json(
        {
          success: false,
          error: `Intent classification failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          timestamp: Date.now(),
        },
        { status: 500 },
      );
    }

    // ============================================================================
    // Layer 2: Framework Selection
    // ============================================================================
    let layer2Result: any;
    try {
      const frameworkSelector = new StructureFrameworkSelector(
        llmClient,
        model,
      );

      // Extract all intents from categories
      const intents = layer1Result.categories.flatMap(
        (category: any) => category.intents,
      );

      layer2Result = await frameworkSelector.select({
        userInput,
        intents,
      });
    } catch (error) {
      console.error("Layer 2 (Framework Selection) error:", error);
      return NextResponse.json(
        {
          success: false,
          error: `Framework selection failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          timestamp: Date.now(),
        },
        { status: 500 },
      );
    }

    // ============================================================================
    // Layer 3: PromptIR Generation
    // ============================================================================
    let layer3Result: any;
    try {
      const promptIRGenerator = new PromptIRGenerator(llmClient, model);

      layer3Result = await promptIRGenerator.generate({
        userInput,
        intentResult: layer1Result,
        frameworkResult: layer2Result,
      });
    } catch (error) {
      console.error("Layer 3 (PromptIR Generation) error:", error);
      return NextResponse.json(
        {
          success: false,
          error: `PromptIR generation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          timestamp: Date.now(),
        },
        { status: 500 },
      );
    }

    // ============================================================================
    // Layer 4: Final Prompt Construction
    // ============================================================================
    let layer4Result: any;
    try {
      const finalConstructor = new FinalPromptConstructor(llmClient, model);

      // Use the first combination for final prompt construction
      const firstCombination = layer3Result.combinations[0];
      if (!firstCombination) {
        throw new Error("No PromptIR combinations available");
      }

      layer4Result = await finalConstructor.construct({
        promptIR: firstCombination.promptIR,
        styleMode: options.styleMode || "general",
        outputFormat: options.outputFormat || "string",
        originalUserInput: userInput,
      });
    } catch (error) {
      console.error("Layer 4 (Final Prompt Construction) error:", error);
      return NextResponse.json(
        {
          success: false,
          error: `Final prompt construction failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          timestamp: Date.now(),
        },
        { status: 500 },
      );
    }

    // ============================================================================
    // Success Response
    // ============================================================================
    const executionTime = Date.now() - startTime;

    const response: GenerationResponse = {
      success: true,
      data: {
        layer1: layer1Result,
        layer2: layer2Result,
        layer3: layer3Result,
        layer4: layer4Result,
      },
      timestamp: Date.now(),
      executionTime,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Generation endpoint error:", error);

    return NextResponse.json(
      {
        success: false,
        error: `Generation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        timestamp: Date.now(),
      },
      { status: 500 },
    );
  }
}

/**
 * GET handler - Returns API information
 */
export async function GET() {
  return NextResponse.json({
    name: "Generation API",
    version: "1.0.0",
    description: "4-layer prompt generation pipeline",
    endpoints: {
      POST: "/api/generate",
    },
    pipeline: [
      {
        layer: 1,
        name: "Intent Classification",
        description: "Analyze user input to identify underlying intents",
      },
      {
        layer: 2,
        name: "Framework Selection",
        description: "Select optimal thinking frameworks",
      },
      {
        layer: 3,
        name: "PromptIR Generation",
        description: "Generate structured intermediate representation",
      },
      {
        layer: 4,
        name: "Final Prompt Construction",
        description: "Transform into polished, ready-to-use prompts",
      },
    ],
  });
}
