import { NextRequest, NextResponse } from "next/server";
import { OpenAIProvider } from "@open-prompt/core";

export async function POST(req: NextRequest) {
  try {
    const { apiKey, baseUrl } = await req.json();

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { valid: false, error: "Invalid API key format" },
        { status: 400 },
      );
    }

    // Initialize OpenAI provider with provided credentials
    const provider = new OpenAIProvider({
      apiKey,
      baseURL: baseUrl || undefined,
    });

    // Validate configuration
    const isValid = provider.validateConfig();

    if (!isValid) {
      return NextResponse.json({
        valid: false,
        error: "API key configuration is invalid",
      });
    }

    // Test the API key with a minimal request
    try {
      // Make a simple chat completion request to validate the key
      const response = await provider.chat({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: "test",
          },
        ],
        maxTokens: 5,
      });

      // If we get here, the key is valid
      return NextResponse.json({
        valid: true,
        model: response.model,
      });
    } catch (apiError) {
      // Check if it's an authentication error
      const errorMessage =
        apiError instanceof Error ? apiError.message : String(apiError);

      if (
        errorMessage.includes("401") ||
        errorMessage.includes("403") ||
        errorMessage.includes("Unauthorized") ||
        errorMessage.includes("Invalid API key")
      ) {
        return NextResponse.json(
          {
            valid: false,
            error: "Invalid API key or authentication failed",
          },
          { status: 401 },
        );
      }

      // Other errors (rate limit, etc.) - key is valid but there's an issue
      return NextResponse.json({
        valid: true,
        error: "API key is valid but encountered an issue during validation",
        details: errorMessage,
      });
    }
  } catch (error) {
    console.error("Validation error:", error);
    return NextResponse.json(
      {
        valid: false,
        error: "Validation request failed",
      },
      { status: 500 },
    );
  }
}
