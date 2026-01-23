/**
 * Generation API types
 * Types for the 4-layer prompt generation system
 */

import type {
  IntentClassificationResult,
  FrameworkSelectorOutput,
  PromptIRGenerationOutput,
  FinalPromptConstructorOutput,
} from '@open-prompt/core';

// ============================================================================
// Request Types
// ============================================================================

export interface GenerationRequest {
  userInput: string;
  settings: {
    apiKey: string;
    baseUrl?: string;
    model?: string;
  };
  options?: GenerationOptions;
}

export interface GenerationOptions {
  styleMode?: 'gpt' | 'claude' | 'general';
  outputFormat?: 'string' | 'messages';
  languageOverride?: string;
}

// ============================================================================
// Response Types
// ============================================================================

export interface GenerationResponse {
  success: boolean;
  data?: GenerationData;
  error?: string;
  timestamp: number;
  executionTime?: number; // in milliseconds
}

export interface GenerationData {
  layer1: IntentClassificationResult;
  layer2: FrameworkSelectorOutput;
  layer3: PromptIRGenerationOutput;
  layer4: FinalPromptConstructorOutput;
}

export interface GenerationError {
  success: false;
  error: string;
  stage?: 1 | 2 | 3 | 4; // Which stage failed
  partialData?: Partial<GenerationData>; // Any data from completed stages
  timestamp: number;
}

// ============================================================================
// Stage-Specific Types
// ============================================================================

export interface StageProgress {
  stage: 1 | 2 | 3 | 4;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  data?: any;
  error?: string;
}

// ============================================================================
// Validation Types
// ============================================================================

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateGenerationRequest(
  request: any
): request is GenerationRequest {
  return (
    typeof request === 'object' &&
    typeof request.userInput === 'string' &&
    request.userInput.trim().length > 0 &&
    typeof request.settings === 'object' &&
    typeof request.settings.apiKey === 'string' &&
    request.settings.apiKey.length > 0
  );
}

export function validateGenerationOptions(
  options: any
): options is GenerationOptions {
  if (!options || typeof options !== 'object') {
    return true; // Options are optional
  }

  if (options.styleMode) {
    if (
      !['gpt', 'claude', 'general'].includes(options.styleMode)
    ) {
      return false;
    }
  }

  if (options.outputFormat) {
    if (!['string', 'messages'].includes(options.outputFormat)) {
      return false;
    }
  }

  return true;
}
