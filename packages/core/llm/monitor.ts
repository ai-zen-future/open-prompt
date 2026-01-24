import * as fs from "fs";
import * as path from "path";

/**
 * LLM Call Monitoring Data
 */
export interface LLMCallLog {
  timestamp: string;
  provider: string;
  model: string;
  method: "chat" | "streamChat";

  // Request info
  request: {
    messages: Array<{ role: string; content: string }>;
    temperature?: number;
    maxTokens?: number;
  };

  // Response info
  response?: {
    content: string;
    usage?: {
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
    };
  };

  // Performance metrics
  duration: number; // in milliseconds
  success: boolean;
  error?: string;
}

/**
 * Monitor configuration
 */
export interface MonitorConfig {
  enabled: boolean;
  logFilePath?: string;
}

/**
 * Global monitor configuration (default: disabled)
 */
let monitorConfig: MonitorConfig = {
  enabled: false,
  logFilePath: undefined,
};

/**
 * Configure the LLM monitor
 */
export function configureMonitor(config: Partial<MonitorConfig>): void {
  monitorConfig = {
    ...monitorConfig,
    ...config,
  };
}

/**
 * Get current monitor configuration
 */
export function getMonitorConfig(): MonitorConfig {
  return { ...monitorConfig };
}

/**
 * Logger class for LLM calls
 */
class LLMMonitorLogger {
  private logBuffer: LLMCallLog[] = [];
  private flushTimer?: NodeJS.Timeout;

  /**
   * Log an LLM call
   */
  log(logData: LLMCallLog): void {
    if (!monitorConfig.enabled) {
      return;
    }

    this.logBuffer.push(logData);

    // Flush buffer if it gets too large or periodically
    if (this.logBuffer.length >= 10) {
      this.flush();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), 5000);
    }
  }

  /**
   * Write buffered logs to file
   */
  private flush(): void {
    if (this.logBuffer.length === 0) {
      return;
    }

    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = undefined;
    }

    try {
      const logFilePath = monitorConfig.logFilePath || this.getDefaultLogPath();
      const dir = path.dirname(logFilePath);

      // Ensure directory exists
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Append logs to file
      const logLines = this.logBuffer
        .map((log) => JSON.stringify(log))
        .join("\n");

      fs.appendFileSync(logFilePath, logLines + "\n");

      this.logBuffer = [];
    } catch (error) {
      console.error("[LLMMonitor] Failed to write logs:", error);
    }
  }

  /**
   * Get default log file path
   */
  private getDefaultLogPath(): string {
    const date = new Date().toISOString().split("T")[0];
    return path.join(process.cwd(), "logs", `llm-calls-${date}.jsonl`);
  }

  /**
   * Force flush any remaining logs
   */
  forceFlush(): void {
    this.flush();
  }
}

// Singleton instance
const logger = new LLMMonitorLogger();

/**
 * Start monitoring an LLM call
 * @returns A function to call when the LLM call completes
 */
export function startLLMMonitor(
  provider: string,
  model: string,
  method: "chat" | "streamChat",
  request: LLMCallLog["request"],
): (response?: LLMCallLog["response"], error?: string) => void {
  const startTime = Date.now();

  return (response?: LLMCallLog["response"], error?: string) => {
    const duration = Date.now() - startTime;

    const logData: LLMCallLog = {
      timestamp: new Date().toISOString(),
      provider,
      model,
      method,
      request,
      response,
      duration,
      success: !error,
      error,
    };

    logger.log(logData);
  };
}

/**
 * Force flush any pending logs
 */
export function flushLogs(): void {
  logger.forceFlush();
}

// Ensure logs are flushed on process exit
process.on("exit", () => {
  logger.forceFlush();
});

process.on("SIGINT", () => {
  logger.forceFlush();
  process.exit(0);
});

process.on("SIGTERM", () => {
  logger.forceFlush();
  process.exit(0);
});
