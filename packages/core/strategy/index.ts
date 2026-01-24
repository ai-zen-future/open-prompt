/**
 * Strategy Module
 *
 * Implements prompt engineering strategies and intent analysis capabilities
 */

export { IntentClassifier } from "./intent-classifier";
export { StructureFrameworkSelector } from "./structure-framework-selector";
export { PromptIRGenerator } from "./prompt-ir-generator";
export { FinalPromptConstructor } from "./final-prompt-constructor";

// Intent types
export type {
  IntentInstance,
  IntentCategory,
  IntentClassificationResult,
  IntentClassifierInput,
  IntentClassifierOutput,
  InvalidInputResult,
} from "./types/intent.types";

// Structure Framework types
export type {
  FrameworkType,
  FrameworkSelection,
  FrameworkSelectorInput,
  FrameworkSelectorOutput,
  FrameworkSelectionLLMResponse,
} from "./types/structure-framework.types";

// Prompt IR types
export type {
  PromptIR,
  PromptIRGenerationInput,
  PromptIRGenerationOutput,
  IntentFrameworkCombination,
  PromptIRForCombination,
  PromptIRLLMResponse,
} from "./types/prompt-ir.types";

// Final Prompt Constructor types
export type {
  PromptStyleMode,
  FinalPromptFormat,
  PromptMessage,
  FinalPromptString,
  FinalPromptMessages,
  FinalPromptOutput,
  FinalPromptConstructorInput,
  FinalPromptConstructorOutput,
  FinalPromptConstructorLLMResponse,
  LanguageDetectionConfig,
  FinalPromptConstructorOptions,
} from "./types/final-prompt.types";
