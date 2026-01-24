/**
 * Structure Framework Selector
 * LLM-driven structure framework selection with extensibility
 */

import type { LLMClient } from "../llm";
import {
  STRUCTURE_FRAMEWORK_SELECTOR_SYSTEM_PROMPT,
  buildStructureFrameworkSelectorUserPrompt,
} from "../prompts";
import type {
  FrameworkSelection,
  FrameworkSelectorInput,
  FrameworkSelectorOutput,
  FrameworkSelectionLLMResponse,
} from "./types/structure-framework.types";

/**
 * Structure Framework Selector - Selects or creates thinking structure frameworks using LLM
 *
 * This is the second layer of the prompt generation architecture:
 * 1. Intent Classifier → Identifies user intents
 * 2. Structure Framework Selector → Selects/creates appropriate thinking structure frameworks (this layer)
 * 3. Prompt IR Generator → Generates structured Prompt IR
 * 4. Final Prompt Constructor → Transforms PromptIR to final prompts
 *
 * Key capabilities:
 * - Select from established structure frameworks (CoT, MECE, SCQA, etc.)
 * - Create hybrid structure frameworks by combining multiple approaches
 * - Invent custom structure frameworks when existing ones don't fit
 * - Adapt structure frameworks to specific contexts
 */
export class StructureFrameworkSelector {
  private llmClient: LLMClient;
  private model: string;

  constructor(llmClient: LLMClient, model: string) {
    this.llmClient = llmClient;
    this.model = model;
  }

  /**
   * Select or create the most appropriate structure framework for the given intents
   */
  async select(
    input: FrameworkSelectorInput,
  ): Promise<FrameworkSelectorOutput> {
    // Build user prompt with intents and user input
    const userPrompt = buildStructureFrameworkSelectorUserPrompt(
      input.intents,
      input.userInput,
      input.language,
    );

    try {
      // Call LLM for structure framework selection
      const response = await this.llmClient.chat({
        model: this.model,
        messages: [
          {
            role: "system",
            content: STRUCTURE_FRAMEWORK_SELECTOR_SYSTEM_PROMPT,
          },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.5, // Balance creativity and consistency
        maxTokens: 3000,
      });

      // Parse LLM response
      const llmResponse = this.parseLLMResponse(response.content);

      // Build structure framework selection array from LLM response
      const frameworks: FrameworkSelection[] = llmResponse.frameworks.map(
        (fw) => ({
          name: fw.name,
          type: fw.type,
          description: fw.description,
          matchScore: fw.match_score,
          matchReasoning: fw.match_reasoning,
          applicationHint: fw.application_hint,
          template: fw.template,
        }),
      );

      // Apply confidence-based filtering
      // const filteredFrameworks = this.filterFrameworksByConfidence(frameworks);

      return {
        // frameworks: filteredFrameworks,
        frameworks: frameworks,
        overallReasoning: llmResponse.overall_reasoning,
        frameworkSuggestions: llmResponse.framework_suggestions,
        timestamp: Date.now(),
      };
    } catch (error) {
      throw new Error(
        `Structure framework selection failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * Parse LLM response to extract structured data
   */
  private parseLLMResponse(content: string): FrameworkSelectionLLMResponse {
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
   * Update the model used for structure framework selection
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

  /**
   * Filter structure frameworks based on confidence threshold
   * - Sort structure frameworks by matchScore (descending)
   * - Return TOP2 if both ≥ 0.95, otherwise return TOP1
   *
   * Rules:
   * - Always return TOP1 (highest matchScore structure framework)
   * - If TOP2 >= 0.95, also return TOP2
   * - Otherwise, only return TOP1
   */
  // @ts-expect-error - Reserved method for future use
  private _filterFrameworksByConfidence(
    frameworks: FrameworkSelection[],
  ): FrameworkSelection[] {
    if (!frameworks || frameworks.length === 0) {
      return [];
    }

    // Sort by matchScore (descending)
    const sortedFrameworks = [...frameworks].sort(
      (a, b) => b.matchScore - a.matchScore,
    );

    const top1 = sortedFrameworks[0];
    const top2 = sortedFrameworks[1];

    // If TOP2 exists and both TOP1 and TOP2 have high confidence (>= 0.95), return both
    if (top2 && top1.matchScore >= 0.95 && top2.matchScore >= 0.95) {
      return [top1, top2];
    }

    // Otherwise, only return TOP1
    return [top1];
  }
}
