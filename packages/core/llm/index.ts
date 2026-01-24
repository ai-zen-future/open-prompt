/**
 * LLM Abstraction Layer
 *
 * Single source of truth for all LLM interactions in the project.
 * All business logic should depend only on the LLMClient interface,
 * not on specific provider implementations.
 *
 * @see AGENTS.md for LLM integration rules
 */

// Export core types and interfaces
export type {
  Message,
  ChatCompletionOptions,
  ChatCompletionResponse,
  StreamChunk,
  LLMClient,
} from "./llmclient";

// Export providers
export { OpenAIProvider, type OpenAIConfig } from "./providers/openai";

// Export monitoring utilities
export {
  configureMonitor,
  getMonitorConfig,
  startLLMMonitor,
  flushLogs,
  type LLMCallLog,
  type MonitorConfig,
} from "./monitor";

// Re-export LLMClient as the main interface for external use
export { type LLMClient as default } from "./llmclient";
