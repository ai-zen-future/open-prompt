/**
 * Intent Types
 * Types for intent classification and analysis
 */

/**
 * Represents a specific intent instance with reasoning
 */
export interface IntentInstance {
  /** The type/category of this intent */
  intentType: string;

  /** Brief reasoning explaining why this intent was identified */
  reasoning: string;

  /** AI confidence score (0-1) */
  confidence: number;

  /** Suggested prompt direction based on this intent */
  suggestedPromptDirection?: string;
}

/**
 * Represents a category of intent directions
 */
export interface IntentCategory {
  /** Category name/direction */
  category: string;

  /** Description of this intent category */
  description: string;

  /** Specific intent instances within this category */
  intents: IntentInstance[];
}

/**
 * Result returned by IntentClassifier when input is invalid
 * Contains suggestions for improving the input
 */
export interface InvalidInputResult {
  /** Indicates this is an invalid input response */
  isValid: false;

  /** Reason why the input is invalid */
  reason: string;

  /** Specific suggestions for improving the input */
  suggestions: string[];

  /** Example of better input */
  improvedInputExample?: string;

  /** Timestamp of classification */
  timestamp: number;
}

/**
 * Result returned by IntentClassifier
 * Contains multiple intent categories with their instances
 * OR InvalidInputResult if input is invalid
 */
export interface IntentClassificationResult {
  /** Indicates whether valid intents were found */
  isValid: true;

  /** List of identified intent categories */
  categories: IntentCategory[];

  /** Overall analysis summary */
  summary: string;

  /** Timestamp of classification */
  timestamp: number;
}

/**
 * Union type for all possible classification results
 */
export type IntentClassifierOutput =
  | IntentClassificationResult
  | InvalidInputResult;

/**
 * Input for intent classification
 */
export interface IntentClassifierInput {
  /** User's input text to analyze */
  userInput: string;

  /** Optional context about the user or situation */
  context?: string;

  /** Optional constraints or preferences */
  constraints?: string[];

  /** Optional target language for output (e.g., 'en', 'zh') */
  language?: string;
}
