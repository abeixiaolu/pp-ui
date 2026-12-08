import { useState, type ComponentPropsWithoutRef } from "react";
import { Check, Copy } from "lucide-react";

type PreProps = ComponentPropsWithoutRef<"pre"> & {
  "data-lang"?: string;
  "data-code"?: string;
};

const LANG_LABELS: Record<string, string> = {
  tsx: "TSX",
  ts: "TS",
  typescript: "TS",
  jsx: "JSX",
  js: "JS",
  javascript: "JS",
  css: "CSS",
  html: "HTML",
  bash: "BASH",
  sh: "SH",
  shell: "SHELL",
  json: "JSON",
  md: "MD",
  mdx: "MDX",
};

export function CodeBlock({
  children,
  className = "",
  "data-lang": lang,
  "data-code": rawCode,
  ...props
}: PreProps) {
  const [copied, setCopied] = useState(false);
  const langLabel = lang && lang !== "text" ? (LANG_LABELS[lang] ?? lang.toUpperCase()) : null;

  const handleCopy = async () => {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <figure className="not-prose ff-code-block group my-4 overflow-hidden rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]">
      {(langLabel || rawCode) && (
        <div className="flex h-8 items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-3">
          <span className="font-mono text-[10.5px] tracking-[0.04em] text-[var(--ff-subtle)] select-none">
            {langLabel ?? "CODE"}
          </span>
          {rawCode && (
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label={copied ? "Copied" : "Copy code"}
              className="ff-btn ff-btn-ghost h-6 px-1.5 text-[11px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              {copied ? (
                <>
                  <Check className="size-3 text-primary" />
                  <span className="text-primary">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="size-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
      <pre
        {...props}
        className={`m-0 overflow-x-auto bg-transparent px-4 py-3.5 font-mono text-[12px] leading-[19px] ${className}`}
      >
        {children}
      </pre>
    </figure>
  );
}
