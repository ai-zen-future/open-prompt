/**
 * Integration Tests for Strategy Layer
 *
 * Tests the complete four-layer architecture:
 * 1. IntentClassifier - Identifies user intents
 * 2. StructureFrameworkSelector - Selects thinking structure frameworks
 * 3. PromptIRGenerator - Generates Prompt IR from intent × framework combinations
 * 4. FinalPromptConstructor - Transforms PromptIR into final prompts
 *
 * This test suite uses a mock LLM client to avoid external API calls.
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  IntentClassifier,
  StructureFrameworkSelector,
  PromptIRGenerator,
  FinalPromptConstructor,
} from "../strategy";
import type { IntentClassificationResult } from "../strategy/types/intent.types";
import type { FrameworkSelectorOutput } from "../strategy/types/structure-framework.types";
import type { LLMClient } from "../llm";

/**
 * Mock LLM Client for testing
 */
class MockLLMClient implements LLMClient {
  private responseMap: Map<string, any> = new Map();

  // Setup predefined responses for different test scenarios
  setResponse(key: string, response: any) {
    this.responseMap.set(key, response);
  }

  clearResponses() {
    this.responseMap.clear();
  }

  async chat(options: any): Promise<any> {
    const systemPrompt = options.messages[0]?.content || "";

    // Intent Classifier responses - look for "Prompt Generation Intent Analyst"
    if (systemPrompt.includes("Prompt Generation Intent Analyst")) {
      if (this.responseMap.has("intent")) {
        return this.responseMap.get("intent");
      }
      // Default response
      return {
        content: JSON.stringify({
          isValid: true,
          categories: [
            {
              category: "Content Creation",
              description: "Creating written content",
              intents: [
                {
                  intentType: "SEO Content Evaluation",
                  reasoning: "User wants to evaluate SEO content",
                  confidence: 0.95,
                  suggestedPromptDirection: "Create EEAT evaluation framework",
                },
              ],
            },
          ],
          summary: "User wants to create a prompt for SEO article evaluation",
        }),
      };
    }

    // Structure Framework Selector responses - look for "expert in prompt engineering and cognitive structure frameworks"
    if (
      systemPrompt.includes(
        "expert in prompt engineering and cognitive structure frameworks",
      )
    ) {
      if (this.responseMap.has("framework")) {
        return this.responseMap.get("framework");
      }
      // Default response
      return {
        content: JSON.stringify({
          frameworks: [
            {
              name: "Chain of Thought",
              type: "existing",
              description: "Sequential reasoning approach",
              match_score: 0.92,
              match_reasoning: "Well-suited for systematic evaluation",
              application_hint: "Use step-by-step evaluation criteria",
              template:
                "Step 1: Analyze...\nStep 2: Evaluate...\nStep 3: Conclude...",
            },
          ],
          overall_reasoning: "CoT is ideal for structured evaluation tasks",
          framework_suggestions: [
            "Consider adding MECE for comprehensive coverage",
          ],
        }),
      };
    }

    // Prompt IR Generator responses - look for "Prompt Engineering Expert" in context of IR
    if (
      systemPrompt.includes(
        "Prompt Engineering Expert specializing in creating high-quality, structured prompts",
      ) ||
      systemPrompt.includes("Prompt IR (Intermediate Representation)")
    ) {
      if (this.responseMap.has("promptIR")) {
        return this.responseMap.get("promptIR");
      }
      // Default response
      return {
        content: JSON.stringify({
          role: "SEO Content Evaluator",
          goal: "Evaluate articles based on EEAT principles",
          context:
            "EEAT stands for Experience, Expertise, Authoritativeness, and Trustworthiness",
          constraints: [
            "Be objective and fair",
            "Provide specific examples",
            "Use numeric scores where applicable",
          ],
          process:
            "1. Review the article\n2. Assess each EEAT component\n3. Provide overall score",
          output:
            "Structured evaluation report with scores and recommendations",
          structure: {
            frameworkName: "Chain of Thought",
            template:
              "Step 1: {analysis}\nStep 2: {evaluation}\nStep 3: {conclusion}",
          },
          tools: ["Google Search", "Authority database"],
          terminationConditions: ["All EEAT components evaluated"],
        }),
      };
    }

    // Final Prompt Constructor responses - look for "expert Prompt Engineer" with "transform structured PromptIR"
    if (
      systemPrompt.includes("expert Prompt Engineer") &&
      systemPrompt.includes("transform structured PromptIR")
    ) {
      if (this.responseMap.has("finalPrompt")) {
        return this.responseMap.get("finalPrompt");
      }
      // Default response
      return {
        content: JSON.stringify({
          final_prompt:
            "You are an expert SEO content evaluator. Your task is to evaluate articles based on EEAT principles...",
          language: "en",
          reasoning: "Created clear, actionable prompt for SEO evaluation",
          system_message:
            "You are an SEO expert specializing in content quality assessment.",
          user_message:
            "Please evaluate the following article using EEAT principles...",
        }),
      };
    }

    throw new Error(
      `Unknown request type: ${systemPrompt.substring(0, 100)}...`,
    );
  }

  async streamChat(
    _options: any,
    _onChunk: (chunk: any) => void,
  ): Promise<void> {
    // Not implemented for tests
    throw new Error("streamChat not implemented in mock");
  }

  validateConfig(): boolean {
    return true;
  }

  getProviderName(): string {
    return "MockProvider";
  }
}

describe("Strategy Layer Integration Tests", () => {
  let mockLLM: MockLLMClient;
  let intentClassifier: IntentClassifier;
  let frameworkSelector: StructureFrameworkSelector;
  let promptIRGenerator: PromptIRGenerator;
  let finalConstructor: FinalPromptConstructor;

  beforeEach(() => {
    mockLLM = new MockLLMClient();
    intentClassifier = new IntentClassifier(mockLLM, "gpt-4o-mini");
    frameworkSelector = new StructureFrameworkSelector(mockLLM, "gpt-4o-mini");
    promptIRGenerator = new PromptIRGenerator(mockLLM, "gpt-4o-mini");
    finalConstructor = new FinalPromptConstructor(mockLLM, "gpt-4o-mini");
  });

  describe("Complete Workflow - Happy Path", () => {
    it("should execute the full four-layer pipeline successfully", async () => {
      const userInput = "Generate a SEO article EEAT evaluation prompt";

      // Layer 1: Intent Classification
      const intentResult = await intentClassifier.classify({ userInput });
      expect(intentResult.isValid).toBe(true);
      if (intentResult.isValid) {
        expect(intentResult.categories).toHaveLength(1);
        expect(intentResult.categories[0].intents).toHaveLength(1);
        expect(
          intentResult.categories[0].intents[0].confidence,
        ).toBeGreaterThanOrEqual(0.95);
      }

      // Layer 2: Structure Framework Selection
      const intents = intentResult.isValid
        ? intentResult.categories.flatMap((c) => c.intents)
        : [];

      const frameworkResult = await frameworkSelector.select({
        userInput,
        intents,
      });

      expect(frameworkResult.frameworks).toBeDefined();
      expect(frameworkResult.frameworks.length).toBeGreaterThan(0);
      expect(frameworkResult.frameworks[0].matchScore).toBeGreaterThan(0.9);

      // Layer 3: Prompt IR Generation
      const promptIRResult = await promptIRGenerator.generate({
        userInput,
        intentResult: intentResult as IntentClassificationResult,
        frameworkResult,
      });

      expect(promptIRResult.combinations).toBeDefined();
      expect(promptIRResult.combinations.length).toBeGreaterThan(0);

      const firstPromptIR = promptIRResult.combinations[0].promptIR;
      expect(firstPromptIR.role).toBeDefined();
      expect(firstPromptIR.goal).toBeDefined();
      expect(firstPromptIR.context).toBeDefined();
      expect(firstPromptIR.constraints).toBeInstanceOf(Array);
      expect(firstPromptIR.process).toBeDefined();
      expect(firstPromptIR.output).toBeDefined();
      expect(firstPromptIR.structure).toBeDefined();
      expect(firstPromptIR.structure.frameworkName).toBeDefined();

      // Layer 4: Final Prompt Construction
      const finalPrompt = await finalConstructor.construct({
        promptIR: firstPromptIR,
        styleMode: "gpt",
        outputFormat: "string",
        originalUserInput: userInput,
      });

      expect(finalPrompt.finalPrompt).toBeDefined();
      expect(finalPrompt.metadata.styleMode).toBe("gpt");
      expect(finalPrompt.metadata.language).toBeDefined();
    });
  });

  describe("Intent Classifier - Layer 1", () => {
    it("should classify valid input successfully", async () => {
      const userInput = "Create a technical documentation guide for REST APIs";

      const result = await intentClassifier.classify({ userInput });

      expect(result.isValid).toBe(true);
      if (result.isValid) {
        expect(result.categories).toBeDefined();
        expect(result.summary).toBeDefined();
        expect(result.timestamp).toBeDefined();
      }
    });

    it("should handle invalid input with suggestions", async () => {
      // Mock invalid response
      mockLLM.setResponse("intent", {
        content: JSON.stringify({
          isValid: false,
          reason: "Input is too vague",
          suggestions: [
            "Be more specific about the topic",
            "Provide context about your goal",
            "Specify the target audience",
          ],
          improvedInputExample:
            "Create a technical guide for building REST APIs with Node.js",
        }),
      });

      const result = await intentClassifier.classify({
        userInput: "help me write something",
      });

      expect(result.isValid).toBe(false);
      if (!result.isValid) {
        expect(result.reason).toBeDefined();
        expect(result.suggestions).toBeDefined();
        expect(result.suggestions.length).toBeGreaterThan(0);
      }
    });

    it("should include context when provided", async () => {
      const userInput = "Write a sales email";
      const context = "Selling enterprise software to CTOs";

      const result = await intentClassifier.classify({ userInput, context });

      expect(result.isValid).toBe(true);
    });

    it("should filter intents by confidence threshold", async () => {
      // Mock response with multiple intents
      mockLLM.setResponse("intent", {
        content: JSON.stringify({
          isValid: true,
          categories: [
            {
              category: "Content Creation",
              description: "Creating content",
              intents: [
                {
                  intentType: "High Confidence Intent",
                  reasoning: "Very clear intent",
                  confidence: 0.98,
                },
                {
                  intentType: "Medium Confidence Intent",
                  reasoning: "Somewhat clear",
                  confidence: 0.85,
                },
                {
                  intentType: "Low Confidence Intent",
                  reasoning: "Not very clear",
                  confidence: 0.65,
                },
              ],
            },
          ],
          summary: "Multiple intents detected",
        }),
      });

      const result = await intentClassifier.classify({
        userInput: "test input",
      });

      expect(result.isValid).toBe(true);
      if (result.isValid) {
        // Should filter out low-confidence intents
        const totalIntents = result.categories.reduce(
          (sum, cat) => sum + cat.intents.length,
          0,
        );
        expect(totalIntents).toBeLessThanOrEqual(2); // TOP1 or TOP1+TOP2
      }
    });

    it("should allow custom system prompt", async () => {
      const customPrompt = "You are a custom classifier";
      const classifier = new IntentClassifier(
        mockLLM,
        "gpt-4o-mini",
        customPrompt,
      );

      expect(classifier).toBeDefined();
    });
  });

  describe("Structure Framework Selector - Layer 2", () => {
    it("should select appropriate frameworks", async () => {
      const intents = [
        {
          intentType: "Problem Solving",
          reasoning: "User needs to solve a complex problem",
          confidence: 0.92,
        },
      ];

      const result = await frameworkSelector.select({
        userInput: "Help debug a distributed system issue",
        intents,
      });

      expect(result.frameworks).toBeDefined();
      expect(result.frameworks.length).toBeGreaterThan(0);
      expect(result.overallReasoning).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });

    it("should filter frameworks by match score", async () => {
      // Mock response with multiple frameworks
      mockLLM.setResponse("framework", {
        content: JSON.stringify({
          frameworks: [
            {
              name: "High Match Framework",
              type: "existing",
              description: "Perfect match",
              match_score: 0.96,
              match_reasoning: "Excellent fit",
            },
            {
              name: "Medium Match Framework",
              type: "existing",
              description: "Good match",
              match_score: 0.94,
              match_reasoning: "Good fit",
            },
            {
              name: "Low Match Framework",
              type: "existing",
              description: "Poor match",
              match_score: 0.75,
              match_reasoning: "Not ideal",
            },
          ],
          overall_reasoning: "Found suitable frameworks",
        }),
      });

      const result = await frameworkSelector.select({
        userInput: "test",
        intents: [{ intentType: "Test", reasoning: "test", confidence: 0.9 }],
      });

      // Should return TOP1 or TOP1+TOP2 based on confidence
      expect(result.frameworks.length).toBeLessThanOrEqual(2);
      if (result.frameworks.length === 2) {
        expect(result.frameworks[0].matchScore).toBeGreaterThanOrEqual(0.95);
        expect(result.frameworks[1].matchScore).toBeGreaterThanOrEqual(0.95);
      }
    });

    it("should allow model updates", () => {
      frameworkSelector.setModel("gpt-4o");
      expect(frameworkSelector.getModel()).toBe("gpt-4o");
    });
  });

  describe("Prompt IR Generator - Layer 3", () => {
    it("should generate Prompt IR for intent × framework combinations", async () => {
      const intentResult: IntentClassificationResult = {
        isValid: true,
        categories: [
          {
            category: "Test Category",
            description: "Test",
            intents: [
              {
                intentType: "Test Intent",
                reasoning: "Test reasoning",
                confidence: 0.95,
              },
            ],
          },
        ],
        summary: "Test summary",
        timestamp: Date.now(),
      };

      const frameworkResult: FrameworkSelectorOutput = {
        frameworks: [
          {
            name: "Test Framework",
            type: "existing",
            description: "Test framework",
            matchScore: 0.92,
            matchReasoning: "Good match",
            template: "Test template",
          },
        ],
        overallReasoning: "Test reasoning",
        timestamp: Date.now(),
      };

      const result = await promptIRGenerator.generate({
        userInput: "Test input",
        intentResult,
        frameworkResult,
      });

      expect(result.combinations).toBeDefined();
      expect(result.combinations.length).toBe(1); // 1 intent × 1 framework

      const promptIR = result.combinations[0].promptIR;
      expect(promptIR.role).toBeDefined();
      expect(promptIR.goal).toBeDefined();
      expect(promptIR.context).toBeDefined();
      expect(promptIR.constraints).toBeDefined();
      expect(promptIR.process).toBeDefined();
      expect(promptIR.output).toBeDefined();
      expect(promptIR.structure).toBeDefined();
    });

    it("should create Cartesian product of multiple intents and frameworks", async () => {
      const intentResult: IntentClassificationResult = {
        isValid: true,
        categories: [
          {
            category: "Test Category",
            description: "Test",
            intents: [
              {
                intentType: "Intent A",
                reasoning: "Test",
                confidence: 0.95,
              },
              {
                intentType: "Intent B",
                reasoning: "Test",
                confidence: 0.94,
              },
            ],
          },
        ],
        summary: "Test",
        timestamp: Date.now(),
      };

      const frameworkResult: FrameworkSelectorOutput = {
        frameworks: [
          {
            name: "Framework A",
            type: "existing",
            description: "Test",
            matchScore: 0.95,
            matchReasoning: "Test",
          },
          {
            name: "Framework B",
            type: "existing",
            description: "Test",
            matchScore: 0.94,
            matchReasoning: "Test",
          },
        ],
        overallReasoning: "Test",
        timestamp: Date.now(),
      };

      const result = await promptIRGenerator.generate({
        userInput: "Test",
        intentResult,
        frameworkResult,
      });

      // Should create 2 intents × 2 frameworks = 4 combinations
      expect(result.combinations.length).toBe(4);
    });

    it("should handle process as array or string", async () => {
      // Mock response with process as array
      mockLLM.setResponse("promptIR", {
        content: JSON.stringify({
          role: "Test Role",
          goal: "Test Goal",
          context: "Test Context",
          constraints: ["constraint1"],
          process: ["Step 1", "Step 2", "Step 3"],
          output: "Test Output",
          structure: {
            frameworkName: "Test Framework",
            template: "Test Template",
          },
        }),
      });

      const intentResult: IntentClassificationResult = {
        isValid: true,
        categories: [
          {
            category: "Test",
            description: "Test",
            intents: [
              { intentType: "Test", reasoning: "Test", confidence: 0.95 },
            ],
          },
        ],
        summary: "Test",
        timestamp: Date.now(),
      };

      const frameworkResult: FrameworkSelectorOutput = {
        frameworks: [
          {
            name: "Test",
            type: "existing",
            description: "Test",
            matchScore: 0.95,
            matchReasoning: "Test",
          },
        ],
        overallReasoning: "Test",
        timestamp: Date.now(),
      };

      const result = await promptIRGenerator.generate({
        userInput: "Test",
        intentResult,
        frameworkResult,
      });

      expect(result.combinations[0].promptIR.process).toBe(
        "Step 1\nStep 2\nStep 3",
      );
    });

    it("should allow model updates", () => {
      promptIRGenerator.setModel("gpt-4o");
      expect(promptIRGenerator.getModel()).toBe("gpt-4o");
    });
  });

  describe("Final Prompt Constructor - Layer 4", () => {
    it("should construct final prompt in GPT style", async () => {
      const promptIR = {
        role: "SEO Expert",
        goal: "Evaluate content",
        context: "EEAT framework",
        constraints: ["Be objective", "Provide examples"],
        process: "Analyze and evaluate",
        output: "Evaluation report",
        structure: {
          frameworkName: "CoT",
          template: "Step-by-step evaluation",
        },
      };

      const result = await finalConstructor.construct({
        promptIR,
        styleMode: "gpt",
        outputFormat: "string",
        originalUserInput: "Test input",
      });

      expect(result.finalPrompt.format).toBe("string");
      expect(result.metadata.styleMode).toBe("gpt");
      expect(result.metadata.language).toBeDefined();
    });

    it("should construct final prompt in Claude style", async () => {
      const promptIR = {
        role: "Expert",
        goal: "Help with task",
        context: "Context",
        constraints: [],
        process: "Process",
        output: "Output",
        structure: {
          frameworkName: "Framework",
          template: "Template",
        },
      };

      const result = await finalConstructor.construct({
        promptIR,
        styleMode: "claude",
        outputFormat: "messages",
        originalUserInput: "Test input",
      });

      expect(result.finalPrompt.format).toBe("messages");
      expect(result.metadata.styleMode).toBe("claude");
      if (result.finalPrompt.format === "messages") {
        expect(result.finalPrompt.messages).toBeInstanceOf(Array);
        expect(result.finalPrompt.messages.length).toBeGreaterThan(0);
      }
    });

    it("should auto-detect language from Chinese input", async () => {
      const promptIR = {
        role: "SEO专家",
        goal: "评估文章",
        context: "EEAT框架",
        constraints: ["客观评估"],
        process: "分析流程",
        output: "评估报告",
        structure: {
          frameworkName: "CoT",
          template: "模板",
        },
      };

      const result = await finalConstructor.construct({
        promptIR,
        styleMode: "general",
        outputFormat: "string",
        originalUserInput: "生成一个SEO文章评估提示词",
      });

      expect(result.metadata.language).toBe("zh");
    });

    it("should support language override", async () => {
      const promptIR = {
        role: "Expert",
        goal: "Task",
        context: "Context",
        constraints: [],
        process: "Process",
        output: "Output",
        structure: {
          frameworkName: "Framework",
          template: "Template",
        },
      };

      const result = await finalConstructor.construct({
        promptIR,
        styleMode: "general",
        outputFormat: "string",
        languageOverride: "zh",
      });

      expect(result.metadata.language).toBe("zh");
    });

    it("should construct batch prompts", async () => {
      const promptIR1 = {
        role: "Expert1",
        goal: "Goal1",
        context: "Context1",
        constraints: [],
        process: "Process1",
        output: "Output1",
        structure: {
          frameworkName: "Framework1",
          template: "Template1",
        },
      };

      const promptIR2 = {
        role: "Expert2",
        goal: "Goal2",
        context: "Context2",
        constraints: [],
        process: "Process2",
        output: "Output2",
        structure: {
          frameworkName: "Framework2",
          template: "Template2",
        },
      };

      const results = await finalConstructor.constructBatch([
        { promptIR: promptIR1, styleMode: "gpt" },
        { promptIR: promptIR2, styleMode: "claude" },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].metadata.styleMode).toBe("gpt");
      expect(results[1].metadata.styleMode).toBe("claude");
    });

    it("should allow model and configuration updates", () => {
      finalConstructor.setModel("gpt-4o");
      expect(finalConstructor.getModel()).toBe("gpt-4o");

      finalConstructor.setDefaultStyleMode("claude");
      expect(finalConstructor.getDefaultStyleMode()).toBe("claude");

      finalConstructor.setDefaultOutputFormat("messages");
      expect(finalConstructor.getDefaultOutputFormat()).toBe("messages");
    });
  });

  describe("Error Handling", () => {
    it("should handle invalid JSON in intent classification", async () => {
      mockLLM.setResponse("intent", {
        content: "Invalid JSON {{{",
      });

      await expect(
        intentClassifier.classify({ userInput: "test" }),
      ).rejects.toThrow();
    });

    it("should handle invalid Prompt IR structure gracefully", async () => {
      mockLLM.setResponse("promptIR", {
        content: JSON.stringify({
          // Missing required fields
          role: "Test",
          // goal is missing
        }),
      });

      const intentResult: IntentClassificationResult = {
        isValid: true,
        categories: [
          {
            category: "Test",
            description: "Test",
            intents: [
              { intentType: "Test", reasoning: "Test", confidence: 0.95 },
            ],
          },
        ],
        summary: "Test",
        timestamp: Date.now(),
      };

      const frameworkResult: FrameworkSelectorOutput = {
        frameworks: [
          {
            name: "Test",
            type: "existing",
            description: "Test",
            matchScore: 0.95,
            matchReasoning: "Test",
          },
        ],
        overallReasoning: "Test",
        timestamp: Date.now(),
      };

      // PromptIRGenerator uses Promise.allSettled, so it returns empty combinations instead of throwing
      const result = await promptIRGenerator.generate({
        userInput: "Test",
        intentResult,
        frameworkResult,
      });

      // Should return empty combinations array when all combinations fail
      expect(result.combinations).toEqual([]);
    });

    it("should handle invalid final prompt response", async () => {
      mockLLM.setResponse("finalPrompt", {
        content: JSON.stringify({
          // Missing final_prompt field
          language: "en",
        }),
      });

      const promptIR = {
        role: "Expert",
        goal: "Task",
        context: "Context",
        constraints: [],
        process: "Process",
        output: "Output",
        structure: {
          frameworkName: "Framework",
          template: "Template",
        },
      };

      await expect(
        finalConstructor.construct({
          promptIR,
          styleMode: "general",
          outputFormat: "string",
        }),
      ).rejects.toThrow();
    });
  });

  describe("Edge Cases", () => {
    it("should handle frameworks with optional fields", async () => {
      const promptIR = {
        role: "Expert",
        goal: "Task",
        context: "Context",
        constraints: [],
        process: "Process",
        output: "Output",
        structure: {
          frameworkName: "Framework",
          template: "Template",
        },
        // tools and terminationConditions are optional
      };

      const result = await finalConstructor.construct({
        promptIR,
        styleMode: "general",
        outputFormat: "string",
      });

      expect(result.finalPrompt).toBeDefined();
    });
  });
});
