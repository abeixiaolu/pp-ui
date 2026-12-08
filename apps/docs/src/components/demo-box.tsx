"use client";

import { useState, type ReactNode } from "react";
import { Check, Code2, Copy, Eye } from "lucide-react";

export interface DemoBoxProps {
  children: ReactNode;
  code?: string;
  className?: string;
}

export function DemoBox({
  children,
  code,
  className = "",
}: DemoBoxProps) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const trimmedCode = code?.trim();

  const handleCopy = async () => {
    if (!trimmedCode) return;
    try {
      await navigator.clipboard.writeText(trimmedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  };

  if (!trimmedCode) {
    return (
      <div
        className={`not-prose my-4 flex flex-wrap items-center gap-3 rounded-xl border border-edge-normal bg-container p-6 ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-edge-normal bg-container">
      <div className="flex items-center justify-between border-b border-edge-disable bg-fill-normal/60 px-3 py-2">
        <div className="inline-flex items-center gap-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "preview"}
            onClick={() => setTab("preview")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "preview"
                ? "bg-container text-main shadow-xs"
                : "text-assist hover:text-main"
            }`}
          >
            <Eye className="size-3.5" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "code"}
            onClick={() => setTab("code")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "code"
                ? "bg-container text-main shadow-xs"
                : "text-assist hover:text-main"
            }`}
          >
            <Code2 className="size-3.5" />
            <span>Code</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy code"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-assist transition-colors hover:bg-fill-hover hover:text-main"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-success" />
              <span className="text-success">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {tab === "preview" ? (
        <div
          className={`flex flex-wrap items-center gap-3 p-6 ${className}`}
        >
          {children}
        </div>
      ) : (
        <pre className="m-0 overflow-x-auto bg-fill-disable/70 p-4 font-mono text-[13px] leading-relaxed text-main">
          <code>{trimmedCode}</code>
        </pre>
      )}
    </div>
  );
}
