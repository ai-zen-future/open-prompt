/**
 * Hook for prompt generation
 * Manages the generation state and API calls
 */

import { useState, useCallback } from "react";
import { useSettings } from "./use-settings";
import { generatePrompt } from "@/lib/api";
import type {
  GenerationResponse,
  GenerationOptions,
} from "@/types/generation.types";

interface UseGenerationOptions {
  onSuccess?: (data: GenerationResponse) => void;
  onError?: (error: string) => void;
}

interface GenerationState {
  isGenerating: boolean;
  progress: {
    stage: 1 | 2 | 3 | 4 | null;
    message: string;
  };
  data: GenerationResponse | null;
  error: string | null;
}

export function useGeneration(options: UseGenerationOptions = {}) {
  const { apiKey, baseUrl, model } = useSettings();
  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    progress: { stage: null, message: "" },
    data: null,
    error: null,
  });

  const generate = useCallback(
    async (userInput: string, genOptions?: GenerationOptions) => {
      // Reset state
      setState({
        isGenerating: true,
        progress: { stage: 1, message: "Starting generation..." },
        data: null,
        error: null,
      });

      try {
        // Validate API key
        if (!apiKey) {
          throw new Error("API key is not configured");
        }

        // Call generation API
        const response = await generatePrompt(
          userInput,
          apiKey,
          baseUrl || undefined,
          model,
          genOptions,
        );

        if (!response.success) {
          throw new Error(response.error || "Generation failed");
        }

        // Success
        setState({
          isGenerating: false,
          progress: { stage: 4, message: "Complete!" },
          data: response,
          error: null,
        });

        options.onSuccess?.(response);
        return response;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";

        setState({
          isGenerating: false,
          progress: { stage: null, message: "" },
          data: null,
          error: errorMessage,
        });

        options.onError?.(errorMessage);
        throw error;
      }
    },
    [apiKey, baseUrl, model, options],
  );

  const reset = useCallback(() => {
    setState({
      isGenerating: false,
      progress: { stage: null, message: "" },
      data: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    generate,
    reset,
  };
}
