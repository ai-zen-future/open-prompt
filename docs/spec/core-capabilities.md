# Core Capabilities Specification

This document defines the required four-layer architecture for prompt generation in `packages/core`.

## Layer 1: Intent Classifier

**Purpose:** Analyze the user input and decompose it into multiple potential intent directions.

**Requirements:**

- Identify multiple intents with confidence scores.
- Provide brief reasoning for each intent.
- Preserve the original language of the user input.

**Output:** Intent classification results (domain types).

## Layer 2: Framework Selector

**Purpose:** Map each intent to the most appropriate thinking frameworks (e.g., MECE, ACE, autoregressive decomposition).

**Requirements:**

- Select and optionally augment frameworks for each intent.
- Provide a clear mapping from intent to framework.
- Keep framework metadata structured and reusable.

**Output:** Framework selection results (domain types).

## Layer 3: Prompt IR Generator

**Purpose:** Produce structured PromptIR objects that represent each intent as a complete prompt specification.

**Requirements:**

- Combine original input, intent analysis, and framework selection.
- Populate PromptIR fields (role, goal, context, constraints, process, output).
- Include tools and termination conditions when available.
- Maintain language consistency with the input.

**Output:** PromptIR objects suitable for downstream transformation.

## Layer 4: Final Prompt Constructor

**Purpose:** Transform PromptIR into polished, provider-optimized prompts.

**Requirements:**

- Support style modes (general/GPT/Claude) and format outputs (string/messages).
- Keep the prompt language aligned with detected or specified language.
- Ensure the output is ready to use without post-processing.
- Preserve all PromptIR fields in the final prompt.

**Output:** Final prompt payloads (string or messages), with metadata about style and language.
