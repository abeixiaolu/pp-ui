import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { ScrollArea } from "@palmpay/ui";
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
    <figure className="not-prose ff-code-block group my-5 overflow-hidden rounded-[min(var(--ff-radius),12px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] shadow-[var(--ff-shadow-surface-2)]">
      {(langLabel || rawCode) && (
        <div className="flex h-9 items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/85 px-3.5">
          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.04em] text-[var(--ff-subtle)] select-none">
            <span className="size-1.5 rounded-full bg-primary/70" />
            <span>{langLabel ?? "CODE"}</span>
          </span>
          {rawCode && (
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label={copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制代码" : "Copy code"}
              className="ff-btn ff-btn-ghost h-6.5 px-2 text-[11px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <span className="t-icon-swap" data-state={copied ? "b" : "a"}>
                <span className="t-icon" data-icon="a">
                  <Copy className="size-3" />
                </span>
                <span className="t-icon" data-icon="b">
                  <Check className="size-3 text-primary" />
                </span>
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
      <ScrollArea
        orientation="horizontal"
        className="w-full min-w-0"
        viewportClassName="scroll-fade-x"
      >
        <pre
          {...props}
          className={`m-0 w-max min-w-full bg-[var(--ff-surface-1)]/35 px-4.5 py-4 font-mono text-[12.5px] leading-[20px] ${className}`}
        >
          {children}
        </pre>
      </ScrollArea>
    </figure>
  );
}
