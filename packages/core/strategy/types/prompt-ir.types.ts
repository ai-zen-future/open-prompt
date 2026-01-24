/**
 * Prompt IR (Intermediate Representation) Types
 *
 * Defines the structured format for generated prompts that can be adapted
 * to different LLM providers (Claude, GPT, QWEN, etc.)
 */

import type {
  IntentClassificationResult,
  IntentInstance,
} from "./intent.types";
import type {
  FrameworkSelection,
  FrameworkSelectorOutput,
} from "./structure-framework.types";

/**
 * Prompt IR - Structured Intermediate Representation for prompts
 *
 * This format captures all essential components of a prompt in a
 * structured way that can be transformed into provider-specific formats.
 */
export interface PromptIR {
  /**
   * Role - The AI's role, expertise, and persona
   */
  role: string;

  /**
   * Goal - The main objective to accomplish
   */
  goal: string;

  /**
   * Context - Background information and context
   */
  context: string;

  /**
   * Constraints - List of constraints, rules, and limitations
   */
  constraints: string[];

  /**
   * Process - Step-by-step approach or methodology
   */
  process: string;

  /**
   * Output - Expected output format and structure
   */
  output: string;

  /**
   * Structure - Framework structure information from selector stage
   * Contains the framework name and template for structured output
   */
  structure: {
    /** Framework name that was selected */
    frameworkName: string;
    /** Template with placeholders for structured output */
    template: string;
  };

  /**
   * Tools - Optional list of available tools or resources
   */
  tools?: string[];

  /**
   * Termination Conditions - Optional conditions for completion
   */
  terminationConditions?: string[];
}

/**
 * Input for Prompt IR Generation
 */
export interface PromptIRGenerationInput {
  /** Original user input */
  userInput: string;

  /** Result from intent classification (Layer 1) */
  intentResult: IntentClassificationResult;

  /** Result from framework selection (Layer 2) */
  frameworkResult: FrameworkSelectorOutput;

  /** Optional target language for output (e.g., 'en', 'zh') */
  language?: string;
}

/**
 * Intent × Framework Combination
 */
export interface IntentFrameworkCombination {
  /** The intent instance */
  intent: IntentInstance;

  /** The selected framework for this intent */
  framework: FrameworkSelection;

  /** Human-readable label for this combination */
  combinationLabel: string; // e.g., "SEO文章EEAT评测 × Chain of Thought"
}

/**
 * Prompt IR generation result for a single intent × framework combination
 */
export interface PromptIRForCombination {
  /** The combination that generated this Prompt IR */
  combination: IntentFrameworkCombination;

  /** The generated Prompt IR structure */
  promptIR: PromptIR;

  /** Reasoning about why this Prompt IR was generated this way */
  generationReasoning: string;
}

/**
 * Complete Prompt IR Generation Output
 */
export interface PromptIRGenerationOutput {
  /** Original user input */
  userInput: string;

  /** Array of generated Prompt IRs for different combinations */
  combinations: PromptIRForCombination[];

  /** Timestamp of generation */
  timestamp: number;
}

/**
 * JSON Schema for Prompt IR LLM response
 *
 * This schema is used to instruct the LLM to return properly formatted JSON
 * instead of using text descriptions in the prompt.
 */
export interface PromptIRLLMResponse {
  role: string;
  goal: string;
  context: string;
  constraints: string[];
  process: string;
  output: string;
  /** Structure information - framework name and template */
  structure: {
    frameworkName: string;
    template: string;
  };
  tools?: string[];
  terminationConditions?: string[];
}
