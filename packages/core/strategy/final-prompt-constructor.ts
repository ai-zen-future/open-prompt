/**
 * Final Prompt Constructor
 *
 * Layer 4 of the prompt generation architecture:
 * 1. Intent Classifier → Identifies user intents
 * 2. Structure Framework Selector → Selects thinking structure frameworks
 * 3. Prompt IR Generator → Generates structured Prompt IR
 * 4. Final Prompt Constructor → Transforms PromptIR to final prompts (this layer)
 *
 * This component transforms structured PromptIR objects into polished,
 * provider-optimized prompt text ready for use with LLMs.
 */

import type { LLMClient } from "../llm";
import {
  GENERAL_STYLE_SYSTEM_PROMPT,
  GPT_STYLE_SYSTEM_PROMPT,
  CLAUDE_STYLE_SYSTEM_PROMPT,
  buildFinalPromptUserPrompt,
} from "../prompts";
import type {
  FinalPromptConstructorInput,
  FinalPromptConstructorOutput,
  FinalPromptConstructorLLMResponse,
  FinalPromptFormat,
  FinalPromptMessages,
  FinalPromptOutput,
  FinalPromptString,
  LanguageDetectionConfig,
  PromptMessage,
  PromptStyleMode,
  FinalPromptConstructorOptions,
} from "./types/final-prompt.types";

/**
 * Final Prompt Constructor - Transforms PromptIR into polished, ready-to-use prompts
 *
 * This is the fourth layer of the prompt generation architecture.
 * It takes structured PromptIR objects and converts them into
 * final prompt text optimized for specific LLM providers.
 */
export class FinalPromptConstructor {
  private llmClient: LLMClient;
  private model: string;
  private defaultStyleMode: PromptStyleMode;
  private defaultOutputFormat: FinalPromptFormat;
  private languageConfig: LanguageDetectionConfig;

  constructor(
    llmClient: LLMClient,
    model: string,
    options?: FinalPromptConstructorOptions,
  ) {
    this.llmClient = llmClient;
    this.model = model;
    this.defaultStyleMode = options?.defaultStyleMode || "general";
    this.defaultOutputFormat = options?.defaultOutputFormat || "string";
    this.languageConfig = {
      enabled: true,
      fallbackLanguage: "en",
      supportedLanguages: ["en", "zh"],
      ...options?.languageConfig,
    };
  }

  /**
   * Construct final prompt from PromptIR
   */
  async construct(
    input: FinalPromptConstructorInput,
  ): Promise<FinalPromptConstructorOutput> {
    // Step 1: Detect or determine language
    const language = this.determineLanguage(input);

    // Step 2: Determine style mode
    const styleMode = input.styleMode || this.defaultStyleMode;

    // Step 3: Determine output format
    const outputFormat = input.outputFormat || this.defaultOutputFormat;

    // Step 4: Build system prompt based on style mode
    const systemPrompt = this.getSystemPrompt(styleMode);

    // Step 5: Build user prompt with PromptIR data
    const userPrompt = buildFinalPromptUserPrompt(
      input.promptIR,
      language,
      styleMode,
    );

    // Step 6: Call LLM to construct final prompt
    const llmResponse = await this.callLLM(systemPrompt, userPrompt);

    // Step 7: Parse and format response
    const finalPrompt = this.formatResponse(
      llmResponse,
      outputFormat,
      styleMode,
      language,
    );

    return {
      finalPrompt,
      metadata: {
        styleMode,
        language,
        timestamp: Date.now(),
        combinationsProcessed: 1, // Single PromptIR processed
      },
    };
  }

  /**
   * Batch construct final prompts from multiple PromptIRs
   */
  async constructBatch(
    inputs: FinalPromptConstructorInput[],
  ): Promise<FinalPromptConstructorOutput[]> {
    // Process all PromptIRs in parallel
    const results = await Promise.allSettled(
      inputs.map((input) => this.construct(input)),
    );

    // Collect successful results and log failures
    const outputs: FinalPromptConstructorOutput[] = [];
    for (const result of results) {
      if (result.status === "fulfilled") {
        outputs.push(result.value);
      } else {
        console.warn("Failed to construct final prompt:", result.reason);
      }
    }

    return outputs;
  }

  /**
   * Determine language for the prompt
   */
  private determineLanguage(input: FinalPromptConstructorInput): string {
    // Use override if provided
    if (input.languageOverride) {
      return input.languageOverride;
    }

    // Detect from original user input if available
    if (input.originalUserInput && this.languageConfig.enabled) {
      const detected = this.detectLanguage(input.originalUserInput);
      if (detected) {
        return detected;
      }
    }

    // Detect from PromptIR fields
    if (this.languageConfig.enabled) {
      const textToAnalyze = [
        input.promptIR.role,
        input.promptIR.goal,
        input.promptIR.context,
      ].join(" ");

      const detected = this.detectLanguage(textToAnalyze);
      if (detected) {
        return detected;
      }
    }

    // Fallback to default
    return this.languageConfig.fallbackLanguage;
  }

  /**
   * Detect language from text (simple heuristic-based)
   */
  private detectLanguage(text: string): string | null {
    // Simple heuristic: check for CJK characters
    const hasCJK =
      /[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u309f\u30a0-\u30ff]/.test(text);
    if (hasCJK) {
      // Further differentiate Chinese/Japanese
      const hasHiragana = /[\u3040-\u309f]/.test(text);
      if (hasHiragana) return "ja";
      return "zh";
    }

    // Check for Korean
    const hasHangul = /[\uac00-\ud7af\u1100-\u11ff]/.test(text);
    if (hasHangul) return "ko";

    // Default to English for Latin scripts
    // Could be enhanced with more sophisticated detection
    return "en";
  }

  /**
   * Get appropriate system prompt for style mode
   */
  private getSystemPrompt(styleMode: PromptStyleMode): string {
    switch (styleMode) {
      case "gpt":
        return GPT_STYLE_SYSTEM_PROMPT;
      case "claude":
        return CLAUDE_STYLE_SYSTEM_PROMPT;
      case "general":
        return GENERAL_STYLE_SYSTEM_PROMPT;
      default:
        return GENERAL_STYLE_SYSTEM_PROMPT;
    }
  }

  /**
   * Call LLM to construct final prompt
   */
  private async callLLM(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<FinalPromptConstructorLLMResponse> {
    const response = await this.llmClient.chat({
      model: this.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.5, // Lower temperature for consistency
      maxTokens: 6000,
    });

    return this.parseLLMResponse(response.content);
  }

  /**
   * Parse LLM response
   */
  private parseLLMResponse(content: string): FinalPromptConstructorLLMResponse {
    let jsonContent = content;
    let extractionMethod = "";

    try {
      // Method 1: Try to extract JSON from markdown code blocks (greedy match from start)
      // This handles nested code blocks by matching from the first ``` to the last ```
      const jsonMatchFull = content.match(/```(?:json)?\s*([\s\S]*)\s*```$/);
      if (jsonMatchFull) {
        jsonContent = jsonMatchFull[1].trim();
        extractionMethod = "full code block";
      } else {
        // Method 2: Try non-greedy match for simple cases
        const jsonMatchSimple = content.match(
          /```(?:json)?\s*([\s\S]*?)\s*```/,
        );
        if (jsonMatchSimple) {
          jsonContent = jsonMatchSimple[1].trim();
          extractionMethod = "simple code block";
        } else {
          // Method 3: Handle incomplete blocks (missing closing ```)
          jsonContent = content.replace(/^```(?:json)?\s*/, "").trim();
          extractionMethod = "incomplete block";
        }
      }

      // Try parsing the extracted JSON
      let parsed;
      try {
        parsed = JSON.parse(jsonContent);
      } catch (parseError) {
        // If extraction from code block failed, try parsing the entire raw content
        console.warn(
          `Failed to parse extracted JSON (${extractionMethod}), trying raw content...`,
        );
        jsonContent = content.trim();
        parsed = JSON.parse(jsonContent);
        extractionMethod = "raw content";
      }

      // Validate required fields
      if (!parsed.final_prompt || typeof parsed.final_prompt !== "string") {
        throw new Error('Missing or invalid "final_prompt" field');
      }

      if (!parsed.language || typeof parsed.language !== "string") {
        throw new Error('Missing or invalid "language" field');
      }

      return parsed;
    } catch (error) {
      throw new Error(
        `Failed to parse LLM response: ${error instanceof Error ? error.message : "Unknown error"}\nExtraction method: ${extractionMethod}\nExtracted content (${jsonContent.length} chars):\n${jsonContent.substring(0, 1000)}\n...\n\nOriginal response:\n${content}`,
      );
    }
  }

  /**
   * Format response based on output format
   */
  private formatResponse(
    llmResponse: FinalPromptConstructorLLMResponse,
    outputFormat: FinalPromptFormat,
    styleMode: PromptStyleMode,
    language: string,
  ): FinalPromptOutput {
    if (outputFormat === "messages") {
      // Build messages array
      const messages: PromptMessage[] = [];

      // Add system message if provided or if style warrants it
      if (llmResponse.system_message) {
        messages.push({ role: "system", content: llmResponse.system_message });
      } else if (styleMode === "claude") {
        // For Claude, split into system + user if natural
        const systemContent = this.extractSystemContent(
          llmResponse.final_prompt,
        );
        if (systemContent) {
          messages.push({ role: "system", content: systemContent });
        }
      }

      // Add user message
      const userContent = llmResponse.user_message || llmResponse.final_prompt;
      messages.push({ role: "user", content: userContent });

      const result: FinalPromptMessages = {
        format: "messages",
        messages,
        style: styleMode,
        language,
      };
      return result;
    } else {
      // Return as single string
      const result: FinalPromptString = {
        format: "string",
        content: llmResponse.final_prompt,
        style: styleMode,
        language,
      };
      return result;
    }
  }

  /**
   * Extract system content from prompt (for Claude-style)
   */
  private extractSystemContent(fullPrompt: string): string | null {
    // Look for XML-style tags or role sections
    const systemMatch = fullPrompt.match(
      /<(?:role|context|background)>([\s\S]*?)<\/\1>/,
    );
    if (systemMatch) {
      return systemMatch[1].trim();
    }

    // Look for "You are" or similar role declarations at start
    const roleMatch = fullPrompt.match(
      /^(You are|You'll be|Your role)[\s\S]{0,500}?(\n\n|$)/,
    );
    if (roleMatch) {
      return roleMatch[0].trim();
    }

    return null;
  }

  /**
   * Update the model used for final prompt construction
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
   * Update default style mode
   */
  setDefaultStyleMode(styleMode: PromptStyleMode): void {
    this.defaultStyleMode = styleMode;
  }

  /**
   * Update default output format
   */
  setDefaultOutputFormat(format: FinalPromptFormat): void {
    this.defaultOutputFormat = format;
  }

  /**
   * Get current default style mode
   */
  getDefaultStyleMode(): PromptStyleMode {
    return this.defaultStyleMode;
  }

  /**
   * Get current default output format
   */
  getDefaultOutputFormat(): FinalPromptFormat {
    return this.defaultOutputFormat;
  }
}
