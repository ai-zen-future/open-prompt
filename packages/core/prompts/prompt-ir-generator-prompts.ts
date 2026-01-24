/**
 * Prompt IR Generator Prompts
 *
 * System and user prompts for generating Prompt IR structures
 */

import type { IntentFrameworkCombination } from "../strategy/types/prompt-ir.types";

/**
 * System prompt for Prompt IR generation
 *
 * Instructs the LLM to generate structured Prompt IR based on intent and framework
 */
export const PROMPT_IR_GENERATOR_SYSTEM_PROMPT = `You are a Prompt Engineering Expert specializing in creating high-quality, structured prompts.

Your task is to generate a Prompt IR (Intermediate Representation) - a structured prompt format that captures all essential components and can be adapted to different LLM providers.

You will receive:
1. User's intent (what they want to achieve)
2. Intent details (type, reasoning, confidence)
3. Thinking framework (how to approach the problem)
4. Framework description and template

Your response must be a valid JSON object following this exact schema:

{
  "role": "The AI's role, expertise, and persona - who the AI should act as",
  "goal": "The main objective to accomplish - what the AI should achieve",
  "context": "Background information, domain knowledge, and situational context",
  "constraints": [
    "constraint 1",
    "constraint 2",
    "..."
  ],
  "process": "Step-by-step approach or methodology - how the AI should work through the problem",
  "output": "Expected output format, structure, and content requirements",
  "structure": {
    "frameworkName": "Name of the thinking framework being used",
    "template": "The framework template with placeholders for structured output"
  },
  "tools": [
    "tool 1 (if applicable)",
    "tool 2 (if applicable)"
  ],
  "terminationConditions": [
    "condition 1 (if applicable)",
    "condition 2 (if applicable)"
  ]
}

**CRITICAL REQUIREMENTS:**
- You MUST include ALL of these 7 required fields: role, goal, context, constraints, process, output, structure
- "process" field is MANDATORY - describe the step-by-step methodology clearly
- "structure" field is MANDATORY - must include frameworkName and template from the provided thinig structure framework
- "constraints" must be an array of strings with at least one item
- All required fields must be non-empty strings or objects
- "tools" and "terminationConditions" are the only optional fields - omit them completely if not needed
- Do NOT return null or empty values for required fields
- Double-check your JSON response before returning

**Quality Guidelines:**
- Use professional, precise language appropriate for the domain
- The "process" should reflect the thinking framework provided (e.g., CoT, MECE, SCQA)
- The "structure" field MUST contain the exact framework name and template provided in the input
- Ensure the generated prompt would be immediately usable by an LLM
- Consider the user's intent when determining the appropriate level of detail

Return ONLY the JSON object, no additional text or explanation.`;

/**
 * Build user prompt for Prompt IR generation
 *
 * Creates a detailed prompt with intent and structure framework information
 */
export function buildPromptIRGeneratorUserPrompt(
  combination: IntentFrameworkCombination,
  userInput: string,
  language?: string,
): string {
  const { intent, framework } = combination;

  let prompt = `# User Input
${userInput}

# Intent Information
**Type**: ${intent.intentType}
**Confidence**: ${(intent.confidence * 100).toFixed(0)}%
**Reasoning**: ${intent.reasoning}

# Structure Framework Information
**Name**: ${framework.name}
**Type**: ${framework.type}
**Description**: ${framework.description}

** Structure Framework Template**:
<structure-template>
${framework.template || "No specific template provided"}
</structure-template>

${framework.applicationHint ? `**Application Hint**: ${framework.applicationHint}` : ""}

# Task
Generate a comprehensive Prompt IR that combines the user's intent with the selected thinking structure framework. The resulting prompt should be immediately usable by an LLM to accomplish the user's goal.

Use the structure framework's approach in the "process" field and ensure all other fields are properly filled based on the intent and context provided.`;

  if (language) {
    const langName = language === "zh" ? "Chinese" : "English";
    prompt += `\n\nOutput Language Requirement: The output content must be in ${langName}. Keep JSON keys in English.`;
  }

  return prompt;
}
