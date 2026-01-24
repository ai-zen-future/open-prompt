/**
 * Structure Framework Types
 * Types for structure framework selection and management
 */

/**
 * Structure Framework types supported by the system
 */
export type FrameworkType = "existing" | "hybrid" | "custom";

/**
 * A structure framework selection result
 */
export interface FrameworkSelection {
  /** Structure Framework name */
  name: string;

  /** Type of structure framework */
  type: FrameworkType;

  /** Description of what this structure framework does */
  description: string;

  /** Match score (0-1) */
  matchScore: number;

  /** Reasoning for why this structure framework was selected */
  matchReasoning: string;

  /** Specific suggestion for applying this structure framework */
  applicationHint?: string;

  /** Ready-to-use template with placeholders */
  template?: string;
}

/**
 * Input for structure framework selection
 */
export interface FrameworkSelectorInput {
  /** User's original input */
  userInput: string;

  /** Intents detected by Intent Classifier */
  intents: Array<{
    intentType: string;
    reasoning: string;
    confidence: number;
    suggestedPromptDirection?: string;
  }>;

  /** Optional user preferences */
  userPreferences?: {
    /** Preferred structure framework types (keywords) */
    preferredTypes?: string[];
    /** Complexity expectation */
    complexityLevel?: "simple" | "moderate" | "complex";
  };

  /** Optional target language for output (e.g., 'en', 'zh') */
  language?: string;
}

/**
 * Output from structure framework selection
 */
export interface FrameworkSelectorOutput {
  /** Ranked list of structure frameworks (ordered by preference) */
  frameworks: FrameworkSelection[];

  /** Overall reasoning for the selection */
  overallReasoning: string;

  /** Additional suggestions for structure framework usage */
  frameworkSuggestions?: string[];

  /** Timestamp of selection */
  timestamp: number;
}

/**
 * LLM response structure for structure framework selection (internal)
 */
export interface FrameworkSelectionLLMResponse {
  frameworks: Array<{
    name: string;
    type: FrameworkType;
    description: string;
    match_score: number;
    match_reasoning: string;
    application_hint?: string;
    template?: string;
  }>;
  overall_reasoning: string;
  framework_suggestions?: string[];
}
