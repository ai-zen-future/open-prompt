/**
 * Final Prompt Constructor Types
 *
 * Defines the types for transforming PromptIR into polished, ready-to-use prompts
 * with provider-specific optimizations (GPT, Claude, General).
 */

import type { PromptIR } from "./prompt-ir.types";

/**
 * Style mode for prompt construction
 *
 * - `gpt`: Optimized for OpenAI GPT models with imperative structure
 * - `claude`: Optimized for Anthropic Claude models with collaborative tone
 * - `general`: Provider-agnostic approach (default)
 */
export type PromptStyleMode = "gpt" | "claude" | "general";

/**
 * Output format for final prompt
 *
 * - `string`: Single complete prompt text
 * - `messages`: Array of message objects compatible with LLM APIs
 */
export type FinalPromptFormat = "string" | "messages";

/**
 * Message array format (for messages output)
 */
export interface PromptMessage {
  /** Message role */
  role: "system" | "user" | "assistant";
  /** Message content */
  content: string;
}

/**
 * Final prompt output (single string format)
 */
export interface FinalPromptString {
  /** Format identifier */
  format: "string";
  /** The complete prompt text */
  content: string;
  /** Style mode used */
  style: PromptStyleMode;
  /** Language of the prompt */
  language: string;
}

/**
 * Final prompt output (messages array format)
 */
export interface FinalPromptMessages {
  /** Format identifier */
  format: "messages";
  /** Array of message objects */
  messages: PromptMessage[];
  /** Style mode used */
  style: PromptStyleMode;
  /** Language of the prompt */
  language: string;
}

/**
 * Union type for final prompt output
 */
export type FinalPromptOutput = FinalPromptString | FinalPromptMessages;

/**
 * Input for final prompt construction
 */
export interface FinalPromptConstructorInput {
  /** The PromptIR to transform */
  promptIR: PromptIR;

  /** Style mode (default: 'general') */
  styleMode?: PromptStyleMode;

  /** Output format (default: 'string') */
  outputFormat?: FinalPromptFormat;

  /** Original user input (for language detection) */
  originalUserInput?: string;

  /** Override detected language (optional) */
  languageOverride?: string;
}

/**
 * Output from final prompt construction
 */
export interface FinalPromptConstructorOutput {
  /** The constructed final prompt */
  finalPrompt: FinalPromptOutput;

  /** Metadata about the construction */
  metadata: {
    /** Style mode used */
    styleMode: PromptStyleMode;

    /** Detected/input language */
    language: string;

    /** Timestamp */
    timestamp: number;

    /** Number of PromptIR combinations processed */
    combinationsProcessed: number;
  };
}

/**
 * LLM response schema for final prompt construction
 */
export interface FinalPromptConstructorLLMResponse {
  /** The final constructed prompt text */
  final_prompt: string;

  /** Detected/input language */
  language: string;

  /** Brief explanation of construction decisions */
  reasoning?: string;

  /** Optional: System message (if style warrants separation) */
  system_message?: string;

  /** Optional: User message (if style warrants separation) */
  user_message?: string;
}

/**
 * Configuration for language detection
 */
export interface LanguageDetectionConfig {
  /** Whether to enable automatic language detection */
  enabled: boolean;

  /** Fallback language if detection fails */
  fallbackLanguage: string;

  /** List of supported languages */
  supportedLanguages: string[];
}

/**
 * Configuration options for FinalPromptConstructor
 */
export interface FinalPromptConstructorOptions {
  /** Default style mode (default: 'general') */
  defaultStyleMode?: PromptStyleMode;

  /** Default output format (default: 'string') */
  defaultOutputFormat?: FinalPromptFormat;

  /** Language detection configuration */
  languageConfig?: Partial<LanguageDetectionConfig>;
}
