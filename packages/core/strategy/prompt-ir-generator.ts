/**
 * Prompt IR Generator
 *
 * Layer 3 of the prompt generation architecture:
 * 1. Intent Classifier → Identifies user intents
 * 2. Structure Framework Selector → Selects/creates thinking structure frameworks
 * 3. Prompt IR Generator → Generates structured Prompt IR (this layer)
 *
 * This component creates intent × structure framework combinations and generates
 * structured Prompt IR objects for each combination.
 */

import type { LLMClient } from "../llm";
import {
  PROMPT_IR_GENERATOR_SYSTEM_PROMPT,
  buildPromptIRGeneratorUserPrompt,
} from "../prompts";
import type {
  IntentFrameworkCombination,
  PromptIR,
  PromptIRForCombination,
  PromptIRGenerationInput,
  PromptIRGenerationOutput,
  PromptIRLLMResponse,
} from "./types/prompt-ir.types";
import type {
  IntentClassificationResult,
  IntentInstance,
} from "./types/intent.types";
import type {
  FrameworkSelection,
  FrameworkSelectorOutput,
} from "./types/structure-framework.types";

/**
 * Prompt IR Generator - Creates structured Prompt IR from intents and structure frameworks
 *
 * This is the third layer of the prompt generation architecture.
 * It combines intent classification with structure framework selection to generate
 * structured, reusable Prompt IR objects.
 */
export class PromptIRGenerator {
  private llmClient: LLMClient;
  private model: string;

  constructor(llmClient: LLMClient, model: string) {
    this.llmClient = llmClient;
    this.model = model;
  }

  /**
   * Generate Prompt IR for intent × structure framework combinations
   *
   * Creates a Cartesian product of intents and structure frameworks, then generates
   * a Prompt IR for each combination using the LLM.
   */
  async generate(
    input: PromptIRGenerationInput,
  ): Promise<PromptIRGenerationOutput> {
    // Step 1: Extract intents from intent result
    const intents = this.extractIntents(input.intentResult);

    // Step 2: Extract structure frameworks from structure framework result
    const frameworks = this.extractFrameworks(input.frameworkResult);

    // Step 3: Create Cartesian product: Intent × Structure Framework
    const combinations = this.createCombinations(intents, frameworks);

    // Step 4: Generate Prompt IR for each combination
    const promptIRResults: PromptIRForCombination[] = [];

    // Generate Prompt IRs in parallel for all combinations
    const results = await Promise.allSettled(
      combinations.map(async (combination) => {
        const promptIR = await this.generatePromptIRForCombination(
          combination,
          input.userInput,
          input.language,
        );

        return {
          combination,
          promptIR,
          generationReasoning: `Generated based on ${combination.intent.intentType} intent (confidence: ${(combination.intent.confidence * 100).toFixed(0)}%) using ${combination.framework.name} structure framework (match score: ${combination.framework.matchScore.toFixed(2)}).`,
        };
      }),
    );

    // Collect successful results and log failures
    for (const result of results) {
      if (result.status === "fulfilled") {
        promptIRResults.push(result.value);
      } else {
        console.warn(
          "Failed to generate Prompt IR for combination:",
          result.reason,
        );
      }
    }

    return {
      userInput: input.userInput,
      combinations: promptIRResults,
      timestamp: Date.now(),
    };
  }

  /**
   * Extract all intents from intent classification result
   */
  private extractIntents(
    intentResult: IntentClassificationResult,
  ): IntentInstance[] {
    if (!intentResult.isValid || !intentResult.categories) {
      throw new Error("Invalid intent classification result");
    }

    // Flatten intents from all categories
    return intentResult.categories.flatMap((category) => category.intents);
  }

  /**
   * Extract all structure frameworks from structure framework selection result
   */
  private extractFrameworks(
    frameworkResult: FrameworkSelectorOutput,
  ): FrameworkSelection[] {
    // Structure frameworks are already returned as a flat, ordered array
    return frameworkResult.frameworks;
  }

  /**
   * Create Cartesian product of intents and structure frameworks
   */
  private createCombinations(
    intents: IntentInstance[],
    frameworks: FrameworkSelection[],
  ): IntentFrameworkCombination[] {
    const combinations: IntentFrameworkCombination[] = [];

    for (const intent of intents) {
      for (const framework of frameworks) {
        combinations.push({
          intent,
          framework,
          combinationLabel: `${intent.intentType} × ${framework.name}`,
        });
      }
    }

    return combinations;
  }

  /**
   * Generate Prompt IR for a single intent × structure framework combination
   */
  private async generatePromptIRForCombination(
    combination: IntentFrameworkCombination,
    userInput: string,
    language?: string,
  ): Promise<PromptIR> {
    // Build user prompt with intent and structure framework information
    const userPrompt = buildPromptIRGeneratorUserPrompt(
      combination,
      userInput,
      language,
    );

    // Call LLM to generate Prompt IR
    const response = await this.llmClient.chat({
      model: this.model,
      messages: [
        { role: "system", content: PROMPT_IR_GENERATOR_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7, // Balance creativity and consistency
      maxTokens: 4000,
    });

    // Parse LLM response
    const llmResponse = this.parseLLMResponse(response.content);

    // Validate and return Prompt IR
    return this.validatePromptIR(llmResponse);
  }

  /**
   * Parse LLM response to extract Prompt IR structure
   */
  private parseLLMResponse(content: string): PromptIRLLMResponse {
    let jsonContent = content;

    try {
      // Try to extract JSON from complete markdown code blocks (```json ... ```)
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        jsonContent = jsonMatch[1].trim();
      } else {
        // Handle incomplete markdown blocks (missing closing ```)
        // Remove opening ```json or ``` if present
        jsonContent = content.replace(/^```(?:json)?\s*/, "").trim();
      }

      // Try parsing extracted JSON or entire response as JSON
      return JSON.parse(jsonContent);
    } catch (error) {
      throw new Error(
        `Failed to parse LLM response as JSON: ${error instanceof Error ? error.message : "Unknown error"}\nResponse content:\n${content}`,
      );
    }
  }

  /**
   * Validate Prompt IR structure
   */
  private validatePromptIR(response: PromptIRLLMResponse): PromptIR {
    // Validate required fields with detailed error messages
    if (!response.role || typeof response.role !== "string") {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: missing or invalid "role" field');
    }
    if (!response.goal || typeof response.goal !== "string") {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: missing or invalid "goal" field');
    }
    if (!response.context || typeof response.context !== "string") {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: missing or invalid "context" field');
    }
    if (!Array.isArray(response.constraints)) {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: "constraints" must be an array');
    }

    // Handle process field - can be string or array
    let processValue: string;
    if (!response.process) {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: missing "process" field');
    } else if (typeof response.process === "string") {
      processValue = response.process;
    } else if (Array.isArray(response.process)) {
      // Convert array to string by joining elements
      processValue = (response.process as string[]).join("\n");
    } else {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: "process" must be a string or array');
    }

    if (!response.output || typeof response.output !== "string") {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error('Invalid Prompt IR: missing or invalid "output" field');
    }
    if (!response.structure || typeof response.structure !== "object") {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error(
        'Invalid Prompt IR: missing or invalid "structure" field',
      );
    }
    if (
      !response.structure.frameworkName ||
      typeof response.structure.frameworkName !== "string"
    ) {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error(
        'Invalid Prompt IR: missing or invalid "structure.frameworkName" field',
      );
    }
    if (
      !response.structure.template ||
      typeof response.structure.template !== "string"
    ) {
      console.error(
        "Invalid Prompt IR response:",
        JSON.stringify(response, null, 2),
      );
      throw new Error(
        'Invalid Prompt IR: missing or invalid "structure.template" field',
      );
    }

    // Return validated Prompt IR
    return {
      role: response.role,
      goal: response.goal,
      context: response.context,
      constraints: response.constraints,
      process: processValue,
      output: response.output,
      structure: response.structure,
      tools: response.tools,
      terminationConditions: response.terminationConditions,
    };
  }

  /**
   * Update the model used for Prompt IR generation
   */
  setModel(model: string): void {
    this.model = model;
  }

  /**
   * Get the current model
   */
  getModel(): string {
    return this.model;
  }
}
