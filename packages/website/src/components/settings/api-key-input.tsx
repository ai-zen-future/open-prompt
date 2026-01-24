"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/i18n-provider";

interface ApiKeyInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  baseUrl?: string;
  disabled?: boolean;
}

type ValidationStatus = "idle" | "validating" | "valid" | "invalid";

export function ApiKeyInput({
  id = "apiKey",
  value,
  onChange,
  baseUrl,
  disabled,
}: ApiKeyInputProps) {
  const { t } = useI18n();
  const [showKey, setShowKey] = React.useState(false);
  const [validationStatus, setValidationStatus] =
    React.useState<ValidationStatus>("idle");
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  // Debounce API key validation (500ms)
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, 500);

    return () => clearTimeout(timer);
  }, [value]);

  // Validate API key when debounced value changes
  React.useEffect(() => {
    if (!debouncedValue || debouncedValue.length < 10) {
      setValidationStatus("idle");
      return;
    }

    const validateKey = async () => {
      setValidationStatus("validating");
      try {
        const response = await fetch("/api/validate-key", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            apiKey: debouncedValue,
            baseUrl: baseUrl || undefined,
          }),
        });

        const data = await response.json();
        setValidationStatus(data.valid ? "valid" : "invalid");
      } catch (error) {
        console.error("Validation error:", error);
        setValidationStatus("invalid");
      }
    };

    validateKey();
  }, [debouncedValue, baseUrl]);

  const toggleVisibility = () => {
    setShowKey(!showKey);
  };

  const getStatusIcon = () => {
    switch (validationStatus) {
      case "validating":
        return (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        );
      case "valid":
        return <Check className="h-4 w-4 text-green-500" />;
      case "invalid":
        return <X className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusMessage = () => {
    switch (validationStatus) {
      case "validating":
        return t.settings.validation.checking;
      case "valid":
        return t.settings.validation.valid;
      case "invalid":
        return t.settings.validation.invalid;
      default:
        return "";
    }
  };

  return (
    <div className="relative">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Input
            id={id}
            type={showKey ? "text" : "password"}
            placeholder="sk-..."
            value={value}
            onChange={(e) => onChange((e.target as HTMLInputElement).value)}
            className="pr-20"
            disabled={disabled}
          />
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {getStatusIcon()}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={toggleVisibility}
              disabled={disabled}
            >
              {showKey ? (
                <EyeOff className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
            </Button>
          </div>
        </div>
      </div>
      {validationStatus !== "idle" && (
        <p
          className={cn(
            "mt-1 text-xs",
            validationStatus === "valid"
              ? "text-green-600 dark:text-green-400"
              : validationStatus === "invalid"
                ? "text-destructive"
                : "text-muted-foreground",
          )}
        >
          {getStatusMessage()}
        </p>
      )}
    </div>
  );
}
