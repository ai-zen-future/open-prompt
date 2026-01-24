/**
 * Core types for LLM abstraction layer
 * All providers must implement these interfaces
 */

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionOptions {
  model: string;
  messages: Message[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface ChatCompletionResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamChunk {
  content: string;
  done: boolean;
}

/**
 * Unified LLM Client Interface
 * All LLM providers must implement this interface
 */
export interface LLMClient {
  /**
   * Send a chat completion request
   */
  chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse>;

  /**
   * Send a streaming chat completion request
   */
  streamChat(
    options: ChatCompletionOptions,
    onChunk: (chunk: StreamChunk) => void,
  ): Promise<void>;

  /**
   * Check if the client is properly configured
   */
  validateConfig(): boolean;

  /**
   * Get the provider name
   */
  getProviderName(): string;
}
