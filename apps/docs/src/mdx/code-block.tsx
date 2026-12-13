import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { ScrollArea } from "@palmpay/ui";
import { CheckIcon, CopyIcon } from "@palmpay/icons";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";

type PreProps = ComponentPropsWithoutRef<"pre"> & {
  "data-lang"?: string;
  "data-code"?: string;
  locale?: "zh" | "en";
};

/** 对齐 FF typeset pre：7% 前景混色、8px 圆角，复制按钮仅在悬停时出现 */
export function CodeBlock({
  children,
  className = "",
  "data-code": rawCode,
  locale = "zh",
  ...props
}: PreProps) {
  const { showToast } = useDocsSettings();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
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
    <div className="not-prose group relative overflow-hidden rounded-md bg-[color-mix(in_oklab,var(--pp-fg)_7%,transparent)]">
      <ScrollArea className="w-full min-w-0">
        <pre
          {...props}
          className={`m-0 w-max min-w-full bg-transparent! px-[1em] py-[0.75em] font-mono text-(length:--fs-caption) leading-(--lh-caption) text-(--pp-fg) ${className}`}
        >
          {children}
        </pre>
      </ScrollArea>
      {rawCode && (
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制代码" : "Copy code"}
          className="absolute top-1.5 right-2 inline-flex size-7 items-center justify-center rounded-(--pp-radius-control) text-(--pp-muted) opacity-0 transition-opacity hover:bg-(--pp-hover) hover:text-(--pp-fg) group-hover:opacity-100 focus-visible:opacity-100"
        >
          {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
        </button>
      )}
    </div>
  );
}
