import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { highlightCodeToHtml } from "@/mdx/shiki-client";

export interface DemoBoxProps {
  children: ReactNode;
  code?: string;
  lang?: string;
  locale?: "zh" | "en";
  className?: string;
  /** 预览区最小高度，默认 min-h-[120px] */
  minHeightClass?: string;
  /** 预览区内边距。none 让演示贴齐边框 */
  padding?: "default" | "compact" | "responsive" | "none";
  align?: "top" | "center" | "bottom";
}

const LABELS = {
  zh: {
    preview: "Preview",
    code: "Code",
    copyAria: "复制代码",
    copied: "已复制",
    copyFailed: "复制失败，请手动复制",
  },
  en: {
    preview: "Preview",
    code: "Code",
    copyAria: "Copy code",
    copied: "Copied",
    copyFailed: "Copy failed — please copy manually",
  },
} as const;

const PADDING = {
  default: "px-4 py-12 sm:px-8",
  compact: "px-4 py-4",
  responsive: "px-4 py-4 sm:px-8 sm:py-12",
  none: "",
} as const;

const ALIGN = {
  top: "items-start",
  center: "items-center",
  bottom: "items-end",
} as const;

const FRAME =
  "rounded-[var(--ff-radius-frame,12px)] border border-[var(--ff-hairline)]/60 bg-[var(--ff-bg)] transition-[border-color] duration-150 ease-out focus-within:border-[color-mix(in_oklab,var(--ff-fg)_40%,transparent)]";

function ShikiCodeView({ code, lang, minHeightClass }: { code: string; lang: string; minHeightClass: string }) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void highlightCodeToHtml(code, lang).then((rendered) => {
      if (!cancelled) setHtml(rendered);
    });
    return () => {
      cancelled = true;
    };
  }, [code, lang]);

  const preClass = `m-0 w-max min-w-full bg-transparent p-4 font-mono text-site-body text-[var(--ff-fg)] ${minHeightClass}`;

  if (!html) {
    return (
      <ScrollArea orientation="horizontal" className="w-full min-w-0" viewportClassName="scroll-fade-x">
        <pre className={preClass}>
          <code>{code}</code>
        </pre>
      </ScrollArea>
    );
  }

  return (
    <ScrollArea orientation="horizontal" className="w-full min-w-0" viewportClassName="scroll-fade-x">
      <div
        className={`ff-demo-shiki w-max min-w-full text-site-body [&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:p-4 [&_pre]:font-mono ${minHeightClass.replace("min-h-", "[&_pre]:min-h-")}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </ScrollArea>
  );
}

function PreviewTab({
  selected,
  compact,
  onClick,
  children,
}: {
  selected: boolean;
  compact: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`relative z-10 inline-flex cursor-pointer items-center border-none outline-none focus-visible:ring-1 focus-visible:ring-primary ${
        compact ? "h-7 px-2.5" : "h-9 px-3"
      } rounded-[var(--ff-radius-control,8px)] text-site-body transition-colors duration-100 ${
        selected
          ? "text-[var(--ff-fg)]"
          : "text-[var(--ff-muted)] hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
      }`}
      style={{
        fontVariationSettings: selected ? "'wght' 550, 'opsz' 18" : "'wght' 400, 'opsz' 14",
        backgroundColor: selected ? "var(--ff-active)" : undefined,
      }}
    >
      {children}
    </button>
  );
}

/** 对齐 FF ComponentPreview：细边框、Preview/Code 页签、居中预览区 */
export function DemoBox({
  children,
  code,
  lang = "tsx",
  locale,
  className = "",
  minHeightClass = "min-h-[120px]",
  padding = "default",
  align = "center",
}: DemoBoxProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const { settings, showToast } = useDocsSettings();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const compact = settings.density === "compact";

  const resolvedLocale: "zh" | "en" =
    locale ??
    (pathname.startsWith("/en")
      ? "en"
      : pathname.startsWith("/zh")
        ? "zh"
        : typeof document !== "undefined" && document.documentElement.lang.startsWith("en")
          ? "en"
          : "zh");

  const t = LABELS[resolvedLocale];
  const trimmedCode = code?.trim();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!trimmedCode) return;
    const ok = await copyToClipboard(trimmedCode);
    if (!ok) {
      showToast({ label: t.copyFailed, tone: "error" });
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const stage = (
    <div
      className={`flex flex-wrap justify-center gap-2 outline-none ${ALIGN[align]} ${minHeightClass} ${PADDING[padding]} ${className}`}
    >
      {children}
    </div>
  );

  if (!trimmedCode) {
    return (
      <div className={`not-prose typeset-scroll flex overflow-hidden ${FRAME}`}>{stage}</div>
    );
  }

  return (
    <div data-component-preview="" className={`not-prose typeset-scroll relative isolate flex w-full flex-col ${FRAME}`}>
      <div
        className="relative z-[1] flex min-h-[52px] items-center gap-0 border-b border-[var(--ff-hairline)]/60 bg-[var(--ff-bg)] px-3 py-3"
        style={{ borderTopLeftRadius: "inherit", borderTopRightRadius: "inherit" }}
      >
        <div role="tablist" className="inline-flex items-center gap-0.5">
          <PreviewTab selected={tab === "preview"} compact={compact} onClick={() => setTab("preview")}>
            {t.preview}
          </PreviewTab>
          <PreviewTab selected={tab === "code"} compact={compact} onClick={() => setTab("code")}>
            {t.code}
          </PreviewTab>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? t.copied : t.copyAria}
          className={`ml-auto inline-flex cursor-pointer items-center justify-center text-[var(--ff-muted)] transition-colors duration-100 hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)] ${
            compact ? "size-8" : "size-10"
          } rounded-[var(--ff-radius-control,8px)]`}
        >
          {copied ? <Check className="size-4" strokeWidth={1.5} /> : <Copy className="size-4" strokeWidth={1.5} />}
        </button>
      </div>

      <div
        className="overflow-hidden"
        style={{ borderBottomLeftRadius: "inherit", borderBottomRightRadius: "inherit" }}
      >
        {tab === "preview" ? (
          stage
        ) : (
          <ShikiCodeView code={trimmedCode} lang={lang} minHeightClass={minHeightClass} />
        )}
      </div>
    </div>
  );
}
