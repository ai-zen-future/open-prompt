"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/i18n-provider";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  loading?: boolean;
  maxLength?: number;
  placeholder?: string;
  showCounter?: boolean;
  extraActions?: React.ReactNode;
}

const MAX_CHARS = 2000;

export function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  loading = false,
  maxLength = MAX_CHARS,
  placeholder,
  showCounter = true,
  extraActions,
}: ChatInputProps) {
  const { t } = useI18n();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  React.useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const resetHeight = () => {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 300)}px`;
    };

    resetHeight();

    textarea.addEventListener("input", resetHeight);
    return () => textarea.removeEventListener("input", resetHeight);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (value.trim() && !disabled && !loading) {
        onSubmit();
      }
    }
  };

  const charCount = value.length;
  const isNearLimit = charCount > maxLength * 0.9;
  const isAtLimit = charCount >= maxLength;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Textarea
          ref={textareaRef}
          placeholder={placeholder || t.home.inputPlaceholder}
          value={value}
          onChange={(e) => onChange((e.target as HTMLTextAreaElement).value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || loading}
          className={cn(
            "min-h-[120px] resize-none pr-12",
            isAtLimit && "border-destructive focus-visible:ring-destructive",
          )}
          maxLength={maxLength}
        />

        {/* Character count */}
        {showCounter && (
          <div
            className={cn(
              "absolute bottom-3 right-3 text-xs",
              isNearLimit
                ? isAtLimit
                  ? "text-destructive font-semibold"
                  : "text-orange-500"
                : "text-muted-foreground",
            )}
          >
            {charCount}/{maxLength}
          </div>
        )}
      </div>

      {/* Submit button with loading state */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {loading ? t.common.loading : t.common.pressCtrlEnterToSubmit}
        </p>

        <div className="flex items-center gap-3">
          {extraActions}
          <Button
            onClick={onSubmit}
            disabled={!value.trim() || disabled || loading}
            size="lg"
            className="min-w-[140px]"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t.common.loading}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                {t.home.generateButton}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Warning when near limit */}
      {isNearLimit && !isAtLimit && (
        <p className="text-xs text-orange-500">
          {t.common.approachingCharLimit.replace("{max}", String(maxLength))}
        </p>
      )}

      {/* Error when at limit */}
      {isAtLimit && (
        <p className="text-xs text-destructive">
          {t.common.maxCharLimitReached}
        </p>
      )}
    </div>
  );
}
