import OpenAI from "openai";
import type {
  LLMClient,
  ChatCompletionOptions,
  ChatCompletionResponse,
  StreamChunk,
} from "../llmclient";
import { startLLMMonitor } from "../monitor";

export interface OpenAIConfig {
  apiKey: string;
  baseURL?: string;
  defaultModel?: string;
}

/**
 * OpenAI implementation of LLMClient
 */
export class OpenAIProvider implements LLMClient {
  private client: OpenAI;
  private config: OpenAIConfig;

  constructor(config: OpenAIConfig) {
    this.config = config;

    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const model = options.model || this.config.defaultModel || "gpt-4o-mini";

    // Start monitoring
    const monitorRecord = startLLMMonitor(
      this.getProviderName(),
      model,
      "chat",
      {
        messages: options.messages,
        temperature: options.temperature,
        maxTokens: options.maxTokens,
      },
    );

    try {
      const response = await this.client.chat.completions.create({
        model,
        messages: options.messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: false,
      });

      const choice = response.choices[0];
      if (!choice?.message?.content) {
        const finishReason = choice?.finish_reason || "unknown";
        const error =
          `Empty response from OpenAI. Finish reason: ${finishReason}. ` +
          `Model: ${response.model}. ` +
          `Choices count: ${response.choices.length}. ` +
          `Usage: ${JSON.stringify(response.usage)}`;

        // Log error
        monitorRecord(undefined, error);
        throw new Error(error);
      }

      const result = {
        content: choice.message.content,
        model: response.model,
        usage: response.usage
          ? {
              promptTokens: response.usage.prompt_tokens,
              completionTokens: response.usage.completion_tokens,
              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      };

      // Log successful response
      monitorRecord({
        content: result.content,
        usage: result.usage,
      });

      return result;
    } catch (error) {
      // Log error
      monitorRecord(
        undefined,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  async streamChat(
    options: ChatCompletionOptions,
    onChunk: (chunk: StreamChunk) => void,
  ): Promise<void> {
    const model = options.model || this.config.defaultModel || "gpt-4o-mini";

    // Start monitoring
    const monitorRecord = startLLMMonitor(
      this.getProviderName(),
      model,
      "streamChat",
      {
        messages: options.messages,
        temperature: options.temperature,
        maxTokens: options.maxTokens,
      },
    );

    let fullContent = "";

    try {
      const stream = await this.client.chat.completions.create({
        model,
        messages: options.messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        const done = chunk.choices[0]?.finish_reason !== null;

        fullContent += content;

        onChunk({
          content,
          done,
        });
      }

      // Log successful streaming response
      monitorRecord({
        content: fullContent,
      });
    } catch (error) {
      // Log error
      monitorRecord(
        undefined,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  validateConfig(): boolean {
    return !!this.config.apiKey;
  }

  getProviderName(): string {
    return "openai";
  }
}
