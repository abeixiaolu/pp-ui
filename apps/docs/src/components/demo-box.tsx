import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import { Check, Code2, Copy, Eye } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { highlightCodeToHtml } from "@/mdx/shiki-client";

export interface DemoBoxProps {
  children: ReactNode;
  code?: string;
  lang?: string;
  locale?: "zh" | "en";
  className?: string;
}

const LABELS = {
  zh: {
    preview: "预览",
    code: "代码",
    copy: "复制",
    copied: "已复制",
    copyAria: "复制代码",
    copyFailed: "复制失败，请手动复制",
  },
  en: {
    preview: "Preview",
    code: "Code",
    copy: "Copy",
    copied: "Copied",
    copyAria: "Copy code",
    copyFailed: "Copy failed — please copy manually",
  },
} as const;

function ShikiCodeView({ code, lang }: { code: string; lang: string }) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void highlightCodeToHtml(code, lang).then((rendered) => {
      if (!cancelled) {
        setHtml(rendered);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [code, lang]);

  if (!html) {
    return (
      <ScrollArea
        orientation="horizontal"
        className="w-full min-w-0"
        viewportClassName="scroll-fade-x"
      >
        <pre className="m-0 w-max min-w-full bg-transparent px-5 py-4 font-mono text-[12.5px] leading-relaxed text-[var(--ff-fg)]">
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
        className="ff-demo-shiki w-max min-w-full [&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:px-5 [&_pre]:py-4 [&_pre]:font-mono [&_pre]:text-[12.5px] [&_pre]:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </ScrollArea>
  );
}

export function DemoBox({ children, code, lang = "tsx", locale, className = "" }: DemoBoxProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const { showToast } = useDocsSettings();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [pulsing, setPulsing] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const tabGroupRef = useRef<HTMLDivElement>(null);
  const hoverPillRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const previewBtnRef = useRef<HTMLButtonElement>(null);
  const codeBtnRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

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
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    const group = tabGroupRef.current;
    const activePill = activePillRef.current;
    const btn = tab === "preview" ? previewBtnRef.current : codeBtnRef.current;
    if (!group || !activePill || !btn) return;
    const gRect = group.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    activePill.style.width = `${bRect.width}px`;
    activePill.style.height = `${bRect.height}px`;
    activePill.style.transform = `translate3d(${bRect.left - gRect.left}px, ${bRect.top - gRect.top}px, 0)`;
    activePill.style.opacity = "1";
  }, [tab]);

  const handleCopy = async () => {
    if (!trimmedCode) return;
    const ok = await copyToClipboard(trimmedCode);
    if (!ok) {
      showToast({ label: t.copyFailed, tone: "error" });
      return;
    }
    setCopied(true);
    setPulsing(true);
    if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setPulsing(false), 200);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const next = tab === "preview" ? "code" : "preview";
      setTab(next);
      (next === "preview" ? previewBtnRef.current : codeBtnRef.current)?.focus();
    }
  };

  const handleFramePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
    el.style.setProperty("--glow-o", "1");
  };

  const handleFramePointerLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty("--glow-o", "0");
  };

  const handleTabPointerOver = (event: React.PointerEvent<HTMLButtonElement>) => {
    const group = tabGroupRef.current;
    const pill = hoverPillRef.current;
    if (!group || !pill) return;
    const gRect = group.getBoundingClientRect();
    const tRect = event.currentTarget.getBoundingClientRect();
    pill.style.width = `${tRect.width}px`;
    pill.style.height = `${tRect.height}px`;
    pill.style.transform = `translate3d(${tRect.left - gRect.left}px, ${tRect.top - gRect.top}px, 0)`;
    pill.style.opacity = "1";
  };

  const handleTabGroupPointerLeave = () => {
    const pill = hoverPillRef.current;
    if (pill) {
      pill.style.opacity = "0";
    }
  };

  if (!trimmedCode) {
    return (
      <div
        className={`not-prose pp-demo-stage my-5 flex min-h-[136px] flex-wrap items-center gap-3 rounded-[min(var(--ff-radius),14px)] border border-[var(--ff-hairline)] p-7 shadow-[var(--ff-shadow-card)] ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={frameRef}
      data-pulse={pulsing ? "true" : undefined}
      onPointerMove={handleFramePointerMove}
      onPointerLeave={handleFramePointerLeave}
      className="not-prose ff-instrument my-6"
    >
      <div className="ff-instrument-inner relative overflow-hidden bg-[var(--ff-surface-2)]">
        <div className="flex h-10 items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/85 px-2.5">
          <div
            ref={tabGroupRef}
            role="tablist"
            tabIndex={-1}
            onKeyDown={handleTabKeyDown}
            onPointerLeave={handleTabGroupPointerLeave}
            className="relative inline-flex items-center gap-0.5"
          >
            <div
              ref={hoverPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-0 rounded-[min(var(--ff-radius),6px)] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
            />
            <div
              ref={activePillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-[1] rounded-[min(var(--ff-radius),6px)] bg-[var(--ff-surface-2)] opacity-0 shadow-[var(--ff-shadow-surface-2)] transition-[transform,width,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <button
              ref={previewBtnRef}
              type="button"
              role="tab"
              tabIndex={tab === "preview" ? 0 : -1}
              aria-selected={tab === "preview"}
              onPointerOver={handleTabPointerOver}
              onClick={() => setTab("preview")}
              className={`relative z-10 inline-flex h-[27px] cursor-pointer items-center gap-1.5 rounded-[min(var(--ff-radius),6px)] px-2.5 text-[11.5px] outline-none transition-colors duration-75 focus-visible:ring-1 focus-visible:ring-primary ${
                tab === "preview" ? "text-[var(--ff-fg)]" : "text-assist hover:text-[var(--ff-fg)]"
              }`}
              style={{
                fontVariationSettings:
                  tab === "preview" ? "'wght' 580, 'opsz' 14" : "'wght' 450, 'opsz' 14",
              }}
            >
              <Eye className="size-3.5" />
              <span>{t.preview}</span>
            </button>
            <button
              ref={codeBtnRef}
              type="button"
              role="tab"
              tabIndex={tab === "code" ? 0 : -1}
              aria-selected={tab === "code"}
              onPointerOver={handleTabPointerOver}
              onClick={() => setTab("code")}
              className={`relative z-10 inline-flex h-[27px] cursor-pointer items-center gap-1.5 rounded-[min(var(--ff-radius),6px)] px-2.5 text-[11.5px] outline-none transition-colors duration-75 focus-visible:ring-1 focus-visible:ring-primary ${
                tab === "code" ? "text-[var(--ff-fg)]" : "text-assist hover:text-[var(--ff-fg)]"
              }`}
              style={{
                fontVariationSettings:
                  tab === "code" ? "'wght' 580, 'opsz' 14" : "'wght' 450, 'opsz' 14",
              }}
            >
              <Code2 className="size-3.5" />
              <span>{t.code}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden rounded-[4px] bg-[var(--ff-surface-2)]/80 px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ff-subtle)] sm:inline-block">
              {lang}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label={copied ? t.copied : t.copyAria}
              className="ff-btn ff-btn-ghost h-6.5 px-2 text-[11.5px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <span className="t-icon-swap" data-state={copied ? "b" : "a"}>
                <span className="t-icon" data-icon="a">
                  <Copy className="size-3.5" />
                </span>
                <span className="t-icon" data-icon="b">
                  <Check className="size-3.5 text-primary" />
                </span>
              </span>
              <span className="inline-grid items-center justify-items-start">
                <span
                  className={`col-start-1 row-start-1 transition-[opacity,transform] duration-150 ${
                    copied ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100"
                  }`}
                >
                  {t.copy}
                </span>
                <span
                  className={`col-start-1 row-start-1 text-primary transition-[opacity,transform] duration-150 ${
                    copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                  }`}
                >
                  {t.copied}
                </span>
              </span>
            </button>
          </div>
        </div>

        {tab === "preview" ? (
          <div
            className={`pp-demo-stage flex min-h-[160px] flex-wrap items-center justify-center gap-3 px-6 py-11 ${className}`}
          >
            {children}
          </div>
        ) : (
          <div className="bg-[var(--ff-surface-1)]/60">
            <ShikiCodeView code={trimmedCode} lang={lang} />
          </div>
        )}
      </div>
    </div>
  );
}
