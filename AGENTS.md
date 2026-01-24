# AGENTS.md

This file is the sole source of truth for global rules. Every piece of code in this repository must conform to these rules.

## 1. Project Overview

Open-prompt is a monorepo that aims to make prompting "deterministic" rather than magical. The project is in early development stages with a modular architecture organized around the core package.

## 2.Repository Structure

This is a monorepo with the following structure:

```
open-prompt/
├── .claude/                           # Claude configuration
├── .gitignore
├── docs/
│   └── spec/                          # Technical specifications and design docs
├── examples/                          # Example code and usage demonstrations
├── packages/
│   └── core/                          # Core functionality and LLM abstractions
│       ├── llm/                       # LLM abstraction layer
│       │   └── providers/
│       ├── prompts/                   # Prompt templates
│       ├── strategy/                  # Intent analysis and strategies
│       │   └── types/                 # Domain type definitions
│       └── test/                      # Integration tests
│           └── strategy.integration.test.ts
│   └── website/                       # Next.js web application
│       ├── src/app/                   # App router pages
│       ├── src/components/            # React components (shadcn/ui)
│       └── public/                    # Static assets
├── temp/test/                         # Temporary test code (AI-generated),do not add to git worktree
├── AGENTS.md                          # Global rules (this file)
├── CLAUDE.md                          # reference to AGENTS.md
├── README.md
├── package.json                       # Root package configuration
├── pnpm-workspace.yaml                # Monorepo workspace config
├── tsconfig.json                      # Root TypeScript config
└── vitest.config.ts                   # Test framework configuration
```

### Package Dependencies

- **packages/core** → independent package with LLM provider implementations

## 3.Architecture Principles

### 3.1 LLM Integration Pattern (CRITICAL)

All LLM calls must follow this strict architecture:

- **Centralized LLM Interface**: All LLM interactions must be centralized in `core/llm/` directory
- **No Direct SDK Calls**: Business logic layers MUST NOT directly call model SDKs
- **Unified Interface**: The entire project should only depend on the `LLMClient` interface, not specific provider implementations
- **Provider Implementations**: New model providers must:
  - Implement the unified `LLMClient` interface
  - Be placed in `core/llm/providers/*` (e.g., `core/llm/providers/openai.ts`)
  - Follow the established provider pattern

**Example structure:**

```
core/llm/
├── llmclient.ts           # LLMClient interface
└── providers/
    ├── openai.ts      # OpenAI implementation
    └── anthropic.ts   # Anthropic implementation (when added)
```

### 3.2 AI Assisted Development Guidelines (CRITICAL)

- **Centralized Spec Directory**: All AI-generated temporary documents, design specs, and implementation plans MUST be placed in `docs/spec/*.md`. Do NOT arbitrarily create directories elsewhere in the repository.

- **Temporary Test Code Directory**: All AI-generated temporary test code, experimental scripts, and quick validation snippets MUST be placed in `temp/test/` at the repository root. Do NOT scatter temporary test files in other directories.

  **Unit tests are exempt** from this rule and should follow standard conventions:
  - `packages/*/tests/` or `packages/*/src/__tests__/` for package-specific unit tests
  - Test files co-located with source code using `.test.ts` or `.spec.ts` suffixes

- **Global Rules Maintenance**: Every code modification MUST include a check to determine if global rules in AGENTS.md need adjustment. If code changes reveal new patterns or requirements, update AGENTS.md accordingly.

- **Single Source of Truth**: AGENTS.md should ONLY contain:
  - Global architectural principles
  - Cross-cutting concerns
  - Repository-wide rules
  - Technology stack decisions

- **Reference-Based Documentation**: Feature-specific details, implementation guides, and module-specific documentation should be placed in `docs/spec/*.md` and referenced from AGENTS.md using links. This keeps AGENTS.md focused on global rules while maintaining detailed documentation elsewhere.

- **Workflow:**
  - AI generates specs → `docs/spec/feature-name.md`
  - AI generates test scripts → `temp/test/feature-name.test.ts`
  - Implementation completed → Review if AGENTS.md needs updates
  - Feature details → Keep in `docs/spec/`, reference from AGENTS.md
  - Unit tests → Follow standard test directory conventions

- **Code Comment Guidelines (CRITICAL)**:
  - **Logic-Focused Comments**: Only write comments that explain the business logic, algorithm, or "why" behind the code. Do NOT comment on obvious implementation details.
  - **No Implementation Thoughts**: Do NOT include implementation thought process, requirements, or step-by-step reasoning in comments. Comments should describe WHAT the code does logically, not HOW it was implemented or WHY it was implemented in a certain way.
  - **English-Only Comments**: ALL comments must be written in English only, regardless of the project's primary language.
  - **Examples**:

    ```typescript
    // ✅ GOOD: Explains the logic/purpose
    // Calculate compound interest using the formula A = P(1 + r)^t

    // ❌ BAD: Implementation detail/redundant
    // Loop through the array and increment counter

    // ❌ BAD: Implementation thought process
    // I chose to use a Map here because it provides O(1) lookup

    // ❌ BAD: Requirements/step-by-step
    // Step 1: Validate input
    // Step 2: Transform data
    // Step 3: Return result
    ```

### 3.3 Core Implementation Capabilities (CRITICAL)

The core package must implement the following four-layer architecture for prompt generation:

- **Intent Classifier**: Analyzes user input and decomposes it into potential intent directions. Must identify multiple possible intents with confidence scores and reasoning.

- **Structure Framework Selector**: Based on identified intents, selects and supplements the most appropriate thinking structure frameworks (MECE, ACE framework, autoregressive decomposition thinking, etc.). Must map intents to optimal cognitive structure frameworks for structured reasoning.

- **Prompt IR Generator**: Generates structured PromptIR for each intent by combining:
  - Original user input
  - Intent classification results
  - Selected thinking structure frameworks

  Must produce PromptIR outputs optimized for each intent direction with structure framework integration.

- **Final Prompt Constructor**: Transforms PromptIR into polished, provider-optimized prompts.
  Must output ready-to-use prompts (string or messages) aligned with the target style and language.

[See detailed spec: docs/spec/core-capabilities.md](../docs/spec/core-capabilities.md)

### 3.4 Website Capabilities (CRITICAL)

The website package (`packages/website`) provides a visual interface for the core logic:

-   **Interactive Generation Flow**: Visualizes the 4-layer process (Input -> Intent -> Framework -> PromptIR -> Final Prompt).
-   **Stage Management**: Users can intervene and modify specific stages (e.g., selecting specific intents or frameworks).
-   **Preview & Edit**: Real-time preview of generated artifacts (PromptIR JSON, Final Prompt).
-   **Configuration**: UI controls for LLM settings, output styles (GPT/Claude), and language preferences.
-   **Internationalization**: Full support for English and Chinese (i18n).

### Code Conventions (CRITICAL)

#### Type File Naming Convention

Type definition files MUST follow domain-based naming pattern: `{domain}.types.ts`

**Examples:**

- `intent.types.ts` - all intent-related types
- `structure-framework.types.ts` - all structure-framework-related types
- `prompt.types.ts` - all prompt-related types

**Rules:**

1. Group by business domain (intent, structure-framework, prompt, llm, etc.), NOT by technical layer
2. Each domain has ONE primary type file
3. Type files co-located with implementations
4. No generic names like `types.ts` or `index.ts`
5. Re-export domain types for easy imports
   {domain}.types.ts

**Examples:**

```
packages/core/strategy/
├── intent.types.ts # All intent-related types
├── structure-framework.types.ts # All structure-framework-related types
├── prompt.types.ts # All prompt-related types
├── intent-classifier.ts # Implementation
└── structure-framework-selector.ts # Implementation
```

**Rules:**

1. **Domain-Based**: Group types by business domain (intent, structure-framework, prompt, llm, etc.), not by file location
2. **Single Source**: Each domain should have ONE primary type file
3. **Co-location**: Type files should be co-located with their domain implementations
4. **No Generic Types**: Avoid generic names like `types.ts` or `index.ts` for type definitions
5. **Export Pattern**: Re-export domain-specific types from the type file for easy imports

**Import Example:**

```typescript
// Import from domain type file
import type {
  IntentClassificationResult,
  IntentInstance,
} from "./intent.types";
import type {
  FrameworkSelection,
  FrameworkSelectorOutput,
} from "./structure-framework.types";
```

## 4.Technology Stack

- **Build Tool**: Monorepo structure with pnpm workspaces
- **Build Tooling**: tsup for package bundling
- **Web Framework**: Next.js 14+ (App Router)
- **UI Components**: Radix UI + Tailwind CSS (shadcn/ui compatible)
- **Styling**: Tailwind CSS
- **Extension Framework**: WXT (Web Extension Tools) for the browser extension
- **Testing**: Vitest
- **Language**: TypeScript (strict mode enabled)
- **Package Manager**: pnpm
- **Node Version**: >=18.0.0

## 5.Development Commands

### 5.1 Root Commands (Monorepo Level)

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Start Development Website (Root)
pnpm dev

# Testing
pnpm test               # Run all tests once
pnpm test:watch         # Watch mode for tests
pnpm test:ui            # Vitest UI for tests

# Code Quality
pnpm lint               # Run ESLint
pnpm lint:fix           # Fix linting issues
pnpm format             # Format code with Prettier
pnpm format:check       # Check code formatting
pnpm typecheck          # Run TypeScript type checking

# Cleanup
pnpm clean              # Clean all dist directories and node_modules
```

### 5.2 Package-Specific Commands

#### Core Package

```bash
cd packages/core
pnpm build              # Build core library
pnpm dev                # Build core with watch mode
pnpm test               # Run core tests
```

#### Examples

```bash
# From project root
npm run example:core    # Run core package example

# Or directly with tsx
npx tsx examples/core/prompt-construct-sample.ts
```

### 5.3 Testing

```bash
# Navigate to different package
cd packages/core

# Run all tests across all packages
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with UI
pnpm test:ui

# Run tests in watch mode (auto-reload on changes)
pnpm test:watch

# Run tests with coverage
vitest run --coverage

# Run specific test file
vitest run test/strategy.integration.test.ts
```

### 5.4 Type Checking

```bash
# Type check all packages
pnpm typecheck

# Type check specific package
cd packages/core
tsc --noEmit
```

## 6.Project Status

- **Current State**: Active development with monorepo infrastructure established
- **Infrastructure**: Complete workspace configuration with TypeScript, testing, and build tooling
- **Testing**: Comprehensive integration tests for the four-layer strategy architecture (23+ test cases)
- **Active Development**: Working on:
  - Core library with LLM abstractions and intent classification
  - CLI tool for prompt management
  - Browser extension for web integration

## 7.Important Notes

- **Workspace Protocol**: Packages reference each other using `workspace:*` in dependencies
- **Monorepo Management**: Uses pnpm workspaces with centralized build and test scripts
- **Type Safety**: TypeScript strict mode enabled across all packages with project references
- **Testing Structure**:
  - Integration tests: `packages/core/test/` (comprehensive strategy layer tests)
  - Unit tests: `packages/*/tests/` or `packages/*/src/__tests__/`
  - Temporary test code: `temp/test/` (for AI-generated experimental scripts)
- **Entry Points**: Extension uses WXT's entrypoints pattern (popup entrypoint created)
- **Config Files**: All packages have their own `package.json` and `tsconfig.json` extending the root configuration
- **LLM Monitor**: Any LLM performance tracking, latency metrics, or provider observability should be captured via the centralized LLM abstraction in `packages/core/llm/` and reported through a shared monitor/logging interface (avoid ad-hoc logging in business logic).
