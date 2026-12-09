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
    <div className="not-prose group relative overflow-hidden rounded-[8px] bg-[color-mix(in_oklab,var(--ff-fg)_7%,transparent)]">
      <ScrollArea
        orientation="horizontal"
        className="w-full min-w-0"
        viewportClassName="scroll-fade-x"
      >
        <pre
          {...props}
          className={`m-0 w-max min-w-full bg-transparent! px-[1em] py-[0.75em] font-mono text-[length:var(--fs-caption,12px)] leading-[var(--lh-caption,16px)] text-[var(--ff-fg)] ${className}`}
        >
          {children}
        </pre>
      </ScrollArea>
      {rawCode && (
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? (isZh ? "已复制" : "Copied") : isZh ? "复制代码" : "Copy code"}
          className="absolute top-1.5 right-2 inline-flex size-7 items-center justify-center rounded-[var(--ff-radius-control,8px)] text-[var(--ff-muted)] opacity-0 transition-opacity hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)] group-hover:opacity-100 focus-visible:opacity-100"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
      )}
    </div>
  );
}
