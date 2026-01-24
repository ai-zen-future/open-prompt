/**
 * Simple Prompt Construction Example
 *
 * This example demonstrates the basic four-layer workflow of open-prompt:
 * 1. Intent Classifier - Understands what the user wants
 * 2. Structure Framework Selector - Chooses the best thinking framework
 * 3. Prompt IR Generator - Creates structured intermediate representation
 * 4. Final Prompt Constructor - Produces the final, ready-to-use prompt
 *
 * Usage:
 *   # From project root
 *   npx tsx examples/core/prompt-construct-sample.ts
 *
 *   # Or run via npm script
 *   npm run example:core
 */

import { IntentClassifier } from "../../packages/core/strategy";
import { StructureFrameworkSelector } from "../../packages/core/strategy";
import { PromptIRGenerator } from "../../packages/core/strategy";
import { FinalPromptConstructor } from "../../packages/core/strategy";
import { OpenAIProvider } from "../../packages/core/llm";

/**
 * Main function - runs a simple prompt generation workflow
 */
async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("  Open-Prompt: Simple Prompt Construction Example");
  console.log("=".repeat(70) + "\n");

  // ============================================================
  // Step 0: Setup
  // ============================================================

  // Detect configuration type
  const useCustomEndpoint = process.env.CUSTOM_OPENAI_BASE_URL;

  // Configure LLM client based on environment variables
  let llmClient: OpenAIProvider;
  let model: string;

  if (useCustomEndpoint) {
    // Use custom OpenAI-compatible endpoint
    const customApiKey =
      process.env.CUSTOM_OPENAI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      "your-api-key";
    const customBaseURL = process.env.CUSTOM_OPENAI_BASE_URL!;
    model = process.env.CUSTOM_OPENAI_MODEL || "gpt-4o-mini";

    console.log("⚙️  Configuration: Custom OpenAI-compatible endpoint");
    console.log(`   API Key: ${customApiKey.substring(0, 10)}...`);
    console.log(`   Base URL: ${customBaseURL}`);
    console.log(`   Model: ${model}\n`);

    llmClient = new OpenAIProvider({
      apiKey: customApiKey,
      baseURL: customBaseURL,
      defaultModel: model,
    });
  } else {
    // Use default OpenAI API
    const apiKey = process.env.OPENAI_API_KEY || "your-api-key-here";
    model = "gpt-4o-mini";

    console.log("⚙️  Configuration: Default OpenAI API");
    console.log(`   API Key: ${apiKey.substring(0, 10)}...`);
    console.log(`   Model: ${model}\n`);

    llmClient = new OpenAIProvider({
      apiKey,
    });
  }

  // Initialize all four layers
  const intentClassifier = new IntentClassifier(llmClient, model);
  const frameworkSelector = new StructureFrameworkSelector(llmClient, model);
  const promptIRGenerator = new PromptIRGenerator(llmClient, model);
  const finalConstructor = new FinalPromptConstructor(llmClient, model, {
    defaultStyleMode: "general",
    defaultOutputFormat: "string",
  });

  // Your user input - what kind of prompt do you want to create?
  const userInput =
    "Create a prompt for evaluating blog articles based on SEO best practices";

  console.log(`📝 User Input: "${userInput}"\n`);

  // ============================================================
  // Step 1: Intent Classification
  // ============================================================

  console.log("📍 Step 1: Intent Classification");
  console.log("─".repeat(70));

  const intentResult = await intentClassifier.classify({ userInput });

  if (intentResult.isValid) {
    console.log(`✓ Summary: ${intentResult.summary}`);
    console.log(
      `✓ Found ${intentResult.categories.length} intent category(ies):\n`,
    );

    intentResult.categories.forEach((category, idx) => {
      console.log(`  ${idx + 1}. ${category.category}`);
      category.intents.forEach((intent) => {
        console.log(
          `     • ${intent.intentType} (${Math.round(intent.confidence * 100)}% confidence)`,
        );
      });
    });
  } else {
    console.log(`✗ Invalid input: ${intentResult.reason}`);
    console.log("Suggestions:");
    intentResult.suggestions.forEach((suggestion, idx) => {
      console.log(`  ${idx + 1}. ${suggestion}`);
    });
    return;
  }

  console.log("");

  // ============================================================
  // Step 2: Structure Framework Selection
  // ============================================================

  console.log("📍 Step 2: Structure Framework Selection");
  console.log("─".repeat(70));

  // Extract all intents from classification result
  const allIntents = intentResult.categories.flatMap((cat) => cat.intents);

  const frameworkResult = await frameworkSelector.select({
    userInput,
    intents: allIntents,
  });

  console.log(
    `✓ Selected ${frameworkResult.frameworks.length} framework(s):\n`,
  );

  frameworkResult.frameworks.forEach((framework, idx) => {
    console.log(`  ${idx + 1}. ${framework.name}`);
    console.log(`     Match Score: ${framework.matchScore.toFixed(2)}`);
    console.log(`     Type: ${framework.type}`);
    console.log(
      `     Description: ${framework.description.substring(0, 80)}...`,
    );
  });

  console.log("");

  // ============================================================
  // Step 3: Prompt IR Generation
  // ============================================================

  console.log("📍 Step 3: Prompt IR Generation");
  console.log("─".repeat(70));

  const promptIRResult = await promptIRGenerator.generate({
    userInput,
    intentResult,
    frameworkResult,
  });

  console.log(
    `✓ Generated ${promptIRResult.combinations.length} Prompt IR variation(s)\n`,
  );

  // Show first Prompt IR structure
  const firstCombination = promptIRResult.combinations[0];
  const firstPromptIR = firstCombination.promptIR;

  console.log("First Prompt IR Structure:");
  console.log(
    `  Combination: ${firstCombination.combination.combinationLabel}`,
  );
  console.log(`  Role: ${firstPromptIR.role}`);
  console.log(`  Goal: ${firstPromptIR.goal.substring(0, 80)}...`);
  console.log(`  Framework: ${firstPromptIR.structure.frameworkName}`);
  console.log(`  Constraints: ${firstPromptIR.constraints.length} rules`);

  console.log("");

  // ============================================================
  // Step 4: Final Prompt Construction
  // ============================================================

  console.log("📍 Step 4: Final Prompt Construction");
  console.log("─".repeat(70));

  // Use the first Prompt IR to create the final prompt
  const finalPromptResult = await finalConstructor.construct({
    promptIR: firstPromptIR,
    styleMode: "general", // Options: 'general' | 'gpt' | 'claude'
    outputFormat: "string", // Options: 'string' | 'messages'
    originalUserInput: userInput,
  });

  console.log(`✓ Generated final prompt\n`);
  console.log(`  Style: ${finalPromptResult.metadata.styleMode}`);
  console.log(`  Language: ${finalPromptResult.metadata.language}`);
  console.log(`  Format: ${finalPromptResult.finalPrompt.format}\n`);

  // Display the final prompt
  console.log("─".repeat(70));
  console.log("📋 FINAL PROMPT");
  console.log("─".repeat(70));
  console.log("");

  if (finalPromptResult.finalPrompt.format === "string") {
    const promptContent = (finalPromptResult.finalPrompt as any).content;
    console.log(promptContent);
  } else if (finalPromptResult.finalPrompt.format === "messages") {
    const messages = (finalPromptResult.finalPrompt as any).messages;
    messages.forEach((msg: any) => {
      console.log(`[${msg.role.toUpperCase()}]`);
      console.log(msg.content);
      console.log("");
    });
  }

  console.log("");
  console.log("=".repeat(70));
  console.log("✅ Example completed successfully!");
  console.log("=".repeat(70));
  console.log("\nNext steps:");
  console.log("  • Try different user inputs");
  console.log('  • Experiment with different style modes: "gpt", "claude"');
  console.log('  • Use outputFormat: "messages" for API integration');
  console.log("  • Check out the full test in temp/test/full-flow-test.ts");
  console.log("");
}

/**
 * Run the example
 */
async function run() {
  try {
    await main();
  } catch (error) {
    console.error("\n❌ Error:");
    console.error(error instanceof Error ? error.message : error);

    process.exit(1);
  }
}

// Execute if run directly
run();

export { main };
