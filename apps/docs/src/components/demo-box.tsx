import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import { Check, Copy, ScanSearch } from "lucide-react";
import { InspectOverlay } from "@/components/inspect-overlay";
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
    inspect: "检查布局",
  },
  en: {
    preview: "Preview",
    code: "Code",
    copyAria: "Copy code",
    copied: "Copied",
    copyFailed: "Copy failed — please copy manually",
    inspect: "Inspect",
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
  "rounded-(--ff-radius-frame) border border-(--ff-hairline)/60 bg-(--ff-bg) transition-[border-color] duration-150 ease-out focus-within:border-[color-mix(in_oklab,var(--ff-fg)_40%,transparent)]";

function ShikiCodeView({
  code,
  lang,
  minHeightClass,
}: {
  code: string;
  lang: string;
  minHeightClass: string;
}) {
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

  const preClass = `m-0 w-max min-w-full bg-transparent p-4 font-mono text-site-body text-(--ff-fg) ${minHeightClass}`;

  if (!html) {
    return (
      <ScrollArea
        orientation="horizontal"
        className="w-full min-w-0"
        viewportClassName="scroll-fade-x"
      >
        <pre className={preClass}>
          <code>{code}</code>
        </pre>
      </ScrollArea>
    );
  }

  return (
    <ScrollArea
      orientation="horizontal"
      className="w-full min-w-0"
      viewportClassName="scroll-fade-x"
    >
      <div
        className={`ff-demo-shiki w-max min-w-full text-site-body [&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:p-4 [&_pre]:font-mono ${minHeightClass.replace("min-h-", "[&_pre]:min-h-")}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </ScrollArea>
  );
}

function PreviewTab({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`relative z-10 inline-flex h-9 cursor-pointer items-center rounded-(--ff-radius-control) border-none px-3 text-site-body outline-none transition-colors duration-100 focus-visible:ring-1 focus-visible:ring-primary ${
        selected ? "text-(--ff-fg)" : "text-(--ff-muted) hover:bg-(--ff-hover) hover:text-(--ff-fg)"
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
  const { showToast } = useDocsSettings();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [inspecting, setInspecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);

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

  const handleSelectTab = (nextTab: "preview" | "code") => {
    setTab(nextTab);
    if (nextTab === "code") {
      setInspecting(false);
    }
  };

  const handleToggleInspect = () => {
    if (tab !== "preview") {
      setTab("preview");
      setInspecting(true);
      return;
    }
    setInspecting((prev) => !prev);
  };

  const stage = (
    <div
      data-inspect-stage=""
      className={`flex flex-wrap justify-center gap-2 outline-none ${ALIGN[align]} ${minHeightClass} ${PADDING[padding]} ${className}`}
    >
      {children}
    </div>
  );

  if (!trimmedCode) {
    return <div className={`not-prose typeset-scroll flex overflow-hidden ${FRAME}`}>{stage}</div>;
  }

  return (
    <div
      data-component-preview=""
      className={`not-prose typeset-scroll relative isolate flex w-full flex-col ${FRAME}`}
    >
      <div
        className="relative z-1 flex min-h-13 items-center gap-0 border-b border-(--ff-hairline)/60 bg-(--ff-bg) px-3 py-3"
        style={{ borderTopLeftRadius: "inherit", borderTopRightRadius: "inherit" }}
      >
        <div role="tablist" className="inline-flex items-center gap-0.5">
          <PreviewTab selected={tab === "preview"} onClick={() => handleSelectTab("preview")}>
            {t.preview}
          </PreviewTab>
          <PreviewTab selected={tab === "code"} onClick={() => handleSelectTab("code")}>
            {t.code}
          </PreviewTab>
        </div>
        <div className="ml-auto inline-flex items-center gap-1">
          <button
            type="button"
            onClick={handleToggleInspect}
            aria-label={t.inspect}
            title={t.inspect}
            aria-pressed={inspecting}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-(--ff-radius-control) text-(--ff-muted) transition-colors duration-100 hover:bg-(--ff-hover) hover:text-(--ff-fg) aria-pressed:bg-(--ff-active) aria-pressed:text-primary"
          >
            <ScanSearch className="size-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={copied ? t.copied : t.copyAria}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-(--ff-radius-control) text-(--ff-muted) transition-colors duration-100 hover:bg-(--ff-hover) hover:text-(--ff-fg)"
          >
            {copied ? (
              <Check className="size-4" strokeWidth={1.5} />
            ) : (
              <Copy className="size-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      <div
        ref={stageContainerRef}
        className="relative overflow-hidden"
        style={{ borderBottomLeftRadius: "inherit", borderBottomRightRadius: "inherit" }}
      >
        {tab === "preview" ? (
          <>
            {stage}
            {inspecting && <InspectOverlay containerRef={stageContainerRef} />}
          </>
        ) : (
          <ShikiCodeView code={trimmedCode} lang={lang} minHeightClass={minHeightClass} />
        )}
      </div>
    </div>
  );
}
