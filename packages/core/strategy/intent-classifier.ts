import type { LLMClient } from "../llm";
import { INTENT_CLASSIFIER_SYSTEM_PROMPT, buildUserPrompt } from "../prompts";
import type {
  IntentCategory,
  IntentClassificationResult,
  IntentClassifierInput,
  IntentClassifierOutput,
  IntentInstance,
  InvalidInputResult,
} from "./types/intent.types";

/**
 * Intent Classifier
 *
 * Analyzes user input to identify underlying intents and motivations.
 * Uses Agentic reasoning to discover multiple potential intent directions.
 */
export class IntentClassifier {
  private llmClient: LLMClient;
  private systemPrompt: string;
  private model: string;

  constructor(llmClient: LLMClient, model: string, systemPrompt?: string) {
    this.llmClient = llmClient;
    this.model = model;
    this.systemPrompt = systemPrompt || INTENT_CLASSIFIER_SYSTEM_PROMPT;
  }

  /**
   * Classify user intent from input text
   * Returns either IntentClassificationResult or InvalidInputResult
   */
  async classify(
    input: IntentClassifierInput,
  ): Promise<IntentClassifierOutput> {
    const userPrompt = buildUserPrompt({
      ...input,
      language: input.language,
    });

    try {
      const response = await this.llmClient.chat({
        model: this.model,
        messages: [
          { role: "system", content: this.systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7, // Balance creativity and reliability
        maxTokens: 800,
      });

      // Parse JSON response
      const parsed = this.parseResponse(response.content);

      // Check if input is valid
      if (parsed.isValid === false) {
        const invalidResult: InvalidInputResult = {
          isValid: false,
          reason: parsed.reason,
          suggestions: parsed.suggestions || [],
          improvedInputExample: parsed.improvedInputExample,
          timestamp: Date.now(),
        };
        return invalidResult;
      }

      // Valid input - return classification result
      const validResult: IntentClassificationResult = {
        isValid: true,
        // categories: this.filterCategoriesByConfidence(parsed.categories || []),
        categories: parsed.categories,
        summary: parsed.summary || "",
        timestamp: Date.now(),
      };
      return validResult;
    } catch (error) {
      throw new Error(
        `Intent classification failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * Parse LLM response to extract structured data
   */
  private parseResponse(content: string): any {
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
   * Update system prompt (useful for A/B testing or customization)
   */
  updateSystemPrompt(prompt: string): void {
    this.systemPrompt = prompt;
  }

  /**
   * Filter categories based on global intent confidence
   * - Collect all intents from all categories
   * - Sort by confidence (descending)
   * - Return categories containing only TOP1-2 high-confidence intents
   *
   * Rules:
   * - Always return TOP1 (highest confidence intent)
   * - If TOP2 >= 0.95, also return TOP2
   * - Otherwise, only return TOP1
   */
  // @ts-expect-error - Reserved method for future use
  private _filterCategoriesByConfidence(
    categories: IntentCategory[],
  ): IntentCategory[] {
    if (!categories || categories.length === 0) {
      return [];
    }

    // Step 1: Collect all intents with their category references
    type IntentWithCategory = {
      intent: IntentInstance;
      categoryIndex: number;
      confidence: number;
    };

    const allIntents: IntentWithCategory[] = [];
    categories.forEach((category, categoryIndex) => {
      category.intents.forEach((intent) => {
        allIntents.push({
          intent,
          categoryIndex,
          confidence: intent.confidence,
        });
      });
    });

    if (allIntents.length === 0) {
      return [];
    }

    // Step 2: Sort all intents by confidence (descending)
    allIntents.sort((a, b) => b.confidence - a.confidence);

    // Step 3: Determine how many intents to keep
    const top1 = allIntents[0];
    const top2 = allIntents[1];

    let intentsToKeep: IntentWithCategory[] = [];

    if (top2 && top1.confidence >= 0.95 && top2.confidence >= 0.95) {
      // Keep TOP2
      intentsToKeep = [top1, top2];
    } else {
      // Keep only TOP1
      intentsToKeep = [top1];
    }

    // Step 4: Reconstruct categories with filtered intents
    const resultMap = new Map<number, IntentInstance[]>();

    intentsToKeep.forEach((item) => {
      if (!resultMap.has(item.categoryIndex)) {
        resultMap.set(item.categoryIndex, []);
      }
      resultMap.get(item.categoryIndex)!.push(item.intent);
    });

    // Step 5: Build result array
    const result: IntentCategory[] = [];
    resultMap.forEach((intents, categoryIndex) => {
      result.push({
        ...categories[categoryIndex],
        intents: intents, // Only filtered intents
      });
    });

    // Sort result by highest intent confidence (descending)
    result.sort((a, b) => {
      const maxA = Math.max(...a.intents.map((i) => i.confidence), 0);
      const maxB = Math.max(...b.intents.map((i) => i.confidence), 0);
      return maxB - maxA;
    });

    return result;
  }
}
