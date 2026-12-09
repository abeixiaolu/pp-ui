import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";

type PreProps = ComponentPropsWithoutRef<"pre"> & {
  "data-lang"?: string;
  "data-code"?: string;
  locale?: "zh" | "en";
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
  locale = "zh",
  ...props
}: PreProps) {
  const { showToast } = useDocsSettings();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const langLabel = lang && lang !== "text" ? (LANG_LABELS[lang] ?? lang.toUpperCase()) : null;
  const isZh = locale === "zh";

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!rawCode) return;
    const ok = await copyToClipboard(rawCode);
    if (!ok) {
      showToast({
        label: isZh ? "复制失败，请手动复制" : "Copy failed — please copy manually",
        tone: "error",
      });
      return;
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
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
              aria-label={copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制代码" : "Copy code"}
              className="ff-btn ff-btn-ghost h-6 px-1.5 text-[11px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <span className="relative inline-grid size-3 place-items-center">
                <Copy
                  className={`col-start-1 row-start-1 size-3 ${
                    copied ? "scale-75 opacity-0" : "scale-100 opacity-100"
                  }`}
                />
                <Check
                  className={`col-start-1 row-start-1 size-3 text-primary ${
                    copied ? "scale-100 opacity-100" : "scale-75 opacity-0"
                  }`}
                />
              </span>
              <span className="inline-grid items-center justify-items-start">
                <span
                  className={`col-start-1 row-start-1 transition-[opacity,transform] duration-150 ${
                    copied ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100"
                  }`}
                >
                  {isZh ? "复制" : "Copy"}
                </span>
                <span
                  className={`col-start-1 row-start-1 text-primary transition-[opacity,transform] duration-150 ${
                    copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                  }`}
                >
                  {isZh ? "已复制" : "Copied"}
                </span>
              </span>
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
