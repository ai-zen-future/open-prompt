/**
 * Prompts Module
 *
 * Centralized prompt templates for various features
 */

export {
  INTENT_CLASSIFIER_SYSTEM_PROMPT,
  INTENT_CLASSIFIER_USER_PROMPT_TEMPLATE,
  buildUserPrompt,
  type UserPromptInput,
} from './intent-classifier-prompts';

export {
  STRUCTURE_FRAMEWORK_SELECTOR_SYSTEM_PROMPT,
  buildStructureFrameworkSelectorUserPrompt,
} from './structure-framework-selector-prompts';

export {
  PROMPT_IR_GENERATOR_SYSTEM_PROMPT,
  buildPromptIRGeneratorUserPrompt,
} from './prompt-ir-generator-prompts';

export {
  GENERAL_STYLE_SYSTEM_PROMPT,
  GPT_STYLE_SYSTEM_PROMPT,
  CLAUDE_STYLE_SYSTEM_PROMPT,
  buildFinalPromptUserPrompt,
} from './final-prompt-constructor-prompts';
