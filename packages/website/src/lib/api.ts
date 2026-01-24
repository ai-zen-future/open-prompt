/**
 * API client for generation endpoints
 */

import type {
  GenerationRequest,
  GenerationResponse,
  GenerationOptions,
} from "@/types/generation.types";
import type {
  IntentClassificationResult,
  FrameworkSelectorOutput,
  PromptIRGenerationOutput,
  FinalPromptConstructorOutput,
} from "@open-prompt/core";

const API_BASE = "/api";

// ============================================================================
// Stage-specific APIs
// ============================================================================

/**
 * Stage 1: Intent Classification
 */
export async function generateIntentClassification(
  userInput: string,
  apiKey: string,
  baseUrl?: string,
  model?: string,
  language?: string,
): Promise<{
  success: boolean;
  data: IntentClassificationResult;
  error?: string;
}> {
  const response = await fetch(`${API_BASE}/intent-classification`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userInput,
      settings: { apiKey, baseUrl, model },
      language,
    }),
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    return {
      success: false,
      data: null as any,
      error: error.error || "Intent Classification failed",
    };
  }

  return response.json();
}

/**
 * Stage 2: Framework Selection
 */
export async function generateFrameworkSelection(
  userInput: string,
  intents: any[],
  apiKey: string,
  baseUrl?: string,
  model?: string,
  language?: string,
): Promise<{
  success: boolean;
  data: FrameworkSelectorOutput;
  error?: string;
}> {
  const response = await fetch(`${API_BASE}/framework-selection`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userInput,
      intents,
      settings: { apiKey, baseUrl, model },
      language,
    }),
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    return {
      success: false,
      data: null as any,
      error: error.error || "Framework Selection failed",
    };
  }

  return response.json();
}

/**
 * Stage 3: PromptIR Generation
 */
export async function generatePromptIR(
  userInput: string,
  intentResult: IntentClassificationResult,
  frameworkResult: FrameworkSelectorOutput,
  apiKey: string,
  baseUrl?: string,
  model?: string,
  language?: string,
): Promise<{
  success: boolean;
  data: PromptIRGenerationOutput;
  error?: string;
}> {
  const response = await fetch(`${API_BASE}/prompt-ir-generation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userInput,
      intentResult,
      frameworkResult,
      settings: { apiKey, baseUrl, model },
      language,
    }),
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    return {
      success: false,
      data: null as any,
      error: error.error || "PromptIR Generation failed",
    };
  }

  return response.json();
}

/**
 * Stage 4: Final Prompt Construction
 */
export async function generateFinalPrompt(
  promptIR: any,
  originalUserInput: string,
  apiKey: string,
  baseUrl?: string,
  model?: string,
  options?: GenerationOptions & { languageOverride?: string },
): Promise<{
  success: boolean;
  data: FinalPromptConstructorOutput;
  error?: string;
}> {
  const response = await fetch(`${API_BASE}/final-prompt-construction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      promptIR,
      originalUserInput,
      settings: { apiKey, baseUrl, model },
      options,
      language: options?.languageOverride,
    }),
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    return {
      success: false,
      data: null as any,
      error: error.error || "Final Prompt Construction failed",
    };
  }

  return response.json();
}

// ============================================================================
// Legacy Generation API (for backward compatibility)
// ============================================================================

/**
 * Generate prompts using the 4-layer pipeline (all at once)
 * @deprecated Use stage-specific APIs instead
 */
export async function generatePrompt(
  userInput: string,
  apiKey: string,
  baseUrl?: string,
  model?: string,
  options?: GenerationOptions,
): Promise<GenerationResponse> {
  const request: GenerationRequest = {
    userInput,
    settings: {
      apiKey,
      baseUrl,
      model,
    },
    options,
  };

  const response = await fetch(`${API_BASE}/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: "Unknown error",
    }));
    throw new Error(error.error || "Generation failed");
  }

  return response.json();
}

// ============================================================================
// Validation API
// ============================================================================

/**
 * Validate API key
 */
export async function validateApiKey(
  apiKey: string,
  baseUrl?: string,
): Promise<{ valid: boolean; model?: string; error?: string }> {
  const response = await fetch(`${API_BASE}/validate-key`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ apiKey, baseUrl }),
  });

  if (!response.ok) {
    return { valid: false, error: "Validation request failed" };
  }

  return response.json();
}
