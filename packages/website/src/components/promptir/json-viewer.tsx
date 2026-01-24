"use client";

import * as React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Copy, Check, ChevronDown, ChevronRight } from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";

interface JsonViewerProps {
  data: any;
  className?: string;
}

interface JsonNodeProps {
  data: any;
  keyName?: string;
  depth?: number;
  isLast?: boolean;
}

function getTypedValue(value: any): string {
  if (value === null) return "null";
  if (typeof value === "boolean") return value.toString();
  if (typeof value === "number") return value.toString();
  if (typeof value === "string") return `"${value}"`;
  return typeof value;
}

function JsonNode({ data, keyName, depth = 0, isLast = true }: JsonNodeProps) {
  const [isExpanded, setIsExpanded] = React.useState(depth < 2);

  const isObject = data !== null && typeof data === "object";
  const isArray = Array.isArray(data);
  const isEmpty = isObject && Object.keys(data).length === 0;

  const toggleExpanded = () => setIsExpanded(!isExpanded);

  if (!isObject) {
    const value = getTypedValue(data);
    const valueType = typeof data;

    return (
      <span className="inline-flex">
        {keyName && (
          <span className="text-purple-600 dark:text-purple-400 font-medium">
            {keyName}
          </span>
        )}
        {keyName && <span className="text-gray-500">: </span>}
        <span
          className={cn(
            "ml-1",
            valueType === "string" && "text-green-600 dark:text-green-400",
            valueType === "number" && "text-orange-600 dark:text-orange-400",
            valueType === "boolean" && "text-blue-600 dark:text-blue-400",
            value === "null" && "text-red-600 dark:text-red-400",
          )}
        >
          {value}
        </span>
        {!isLast && <span className="text-gray-500">,</span>}
      </span>
    );
  }

  const entries = Object.entries(data);
  const bracketOpen = isArray ? "[" : "{";
  const bracketClose = isArray ? "]" : "}";

  return (
    <div className={cn("ml-4", depth > 0 && "border-l-2 border-muted pl-4")}>
      {keyName && (
        <div className="flex items-center gap-1">
          <button
            onClick={toggleExpanded}
            className="hover:bg-muted rounded p-0.5 transition-colors"
          >
            {!isEmpty &&
              (isExpanded ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              ))}
          </button>
          <span className="text-purple-600 dark:text-purple-400 font-medium">
            {keyName}
          </span>
          <span className="text-gray-500">: </span>
        </div>
      )}
      <span className="text-gray-500">{bracketOpen}</span>

      {!isEmpty && isExpanded && (
        <>
          <div className="pl-2">
            {entries.map(([key, value], index) => (
              <div key={key} className="py-0.5">
                <JsonNode
                  data={value}
                  keyName={isArray ? undefined : key}
                  depth={depth + 1}
                  isLast={index === entries.length - 1}
                />
              </div>
            ))}
          </div>
        </>
      )}

      {!isEmpty && !isExpanded && (
        <span className="text-gray-400 ml-2">... {entries.length} items</span>
      )}

      <span className="text-gray-500">{bracketClose}</span>
      {!isLast && <span className="text-gray-500">,</span>}
    </div>
  );
}

export function JsonViewer({ data, className }: JsonViewerProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const json = JSON.stringify(data, null, 2);
    const success = await copyToClipboard(json);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={cn("relative", className)}>
      <div className="absolute right-2 top-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-8 w-8 p-0"
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>

      <ScrollArea className="h-[600px] w-full rounded-md border bg-background p-6">
        <pre className="text-sm font-mono">
          <JsonNode data={data} />
        </pre>
      </ScrollArea>
    </div>
  );
}
