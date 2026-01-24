# Quick Start Guide

## Configuration

The example supports two configuration methods:

### Option 1: Default OpenAI API (Recommended for quick start)

```bash
export OPENAI_API_KEY="sk-your-actual-api-key"
```

### Option 2: Custom OpenAI-compatible endpoint

```bash
export CUSTOM_OPENAI_API_KEY="your-custom-key"
export CUSTOM_OPENAI_BASE_URL="https://api.your-provider.com"
export CUSTOM_OPENAI_MODEL="your-model-name"
```

**Or create a `.env` file** (copy from `.env.example` and fill in your values)

## Run the Example

After setting up your configuration:

```bash
# From project root
pnpm -w run example:core
```

Or directly with tsx:

```bash
npx tsx examples/core/prompt-construct-sample.ts
```
