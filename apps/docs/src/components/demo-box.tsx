"use client";

import { Suspense, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useShiki } from "fumadocs-core/highlight/client";
import { Check, Code2, Copy, Eye } from "lucide-react";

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
  },
  en: {
    preview: "Preview",
    code: "Code",
    copy: "Copy",
    copied: "Copied",
    copyAria: "Copy code",
  },
} as const;

function ShikiPre({ className = "", style: _style, ...props }: ComponentPropsWithoutRef<"pre">) {
  return (
    <pre
      {...props}
      className={`shiki m-0 overflow-x-auto bg-transparent py-4 font-mono text-[12.5px] leading-relaxed ${className}`}
    />
  );
}

const SHIKI_COMPONENTS = {
  pre: ShikiPre,
};

function ShikiCodeBlock({ code, lang }: { code: string; lang: string }) {
  const rendered = useShiki(code, {
    lang,
    themes: {
      light: "github-light",
      dark: "github-dark",
    },
    defaultColor: false,
    components: SHIKI_COMPONENTS,
  });

  return <>{rendered}</>;
}

function CodeFallback({ code }: { code: string }) {
  return (
    <pre className="m-0 overflow-x-auto bg-transparent px-4 py-4 font-mono text-[12.5px] leading-relaxed text-[var(--ff-fg)]">
      <code>{code}</code>
    </pre>
  );
}

export function DemoBox({ children, code, lang = "tsx", locale, className = "" }: DemoBoxProps) {
  const pathname = usePathname();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [pulsing, setPulsing] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const tabGroupRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  const resolvedLocale: "zh" | "en" =
    locale ??
    (pathname?.startsWith("/en")
      ? "en"
      : pathname?.startsWith("/zh")
        ? "zh"
        : typeof document !== "undefined" && document.documentElement.lang.startsWith("en")
          ? "en"
          : "zh");

  const t = LABELS[resolvedLocale];
  const trimmedCode = code?.trim();

  const handleCopy = async () => {
    if (!trimmedCode) return;
    try {
      await navigator.clipboard.writeText(trimmedCode);
      setCopied(true);
      setPulsing(true);
      window.setTimeout(() => setPulsing(false), 200);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure contexts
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
    const pill = pillRef.current;
    if (!group || !pill) return;
    const gRect = group.getBoundingClientRect();
    const tRect = event.currentTarget.getBoundingClientRect();
    pill.style.width = `${tRect.width}px`;
    pill.style.height = `${tRect.height}px`;
    pill.style.transform = `translate3d(${tRect.left - gRect.left}px, ${tRect.top - gRect.top}px, 0)`;
    pill.style.opacity = "1";
  };

  const handleTabGroupPointerLeave = () => {
    const pill = pillRef.current;
    if (pill) {
      pill.style.opacity = "0";
    }
  };

  if (!trimmedCode) {
    return (
      <div
        className={`not-prose pp-demo-stage my-5 flex min-h-[120px] flex-wrap items-center gap-3 rounded-[2px] border border-[var(--ff-hairline)] p-6 shadow-[var(--ff-shadow-card)] ${className}`}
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
      <div className="relative overflow-hidden rounded-[1px] bg-[var(--ff-surface-2)]">
        <div className="flex h-[38px] items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2">
          <div
            ref={tabGroupRef}
            role="tablist"
            onPointerLeave={handleTabGroupPointerLeave}
            className="relative inline-flex items-center gap-0.5"
          >
            <div
              ref={pillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-0 rounded-[1px] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
            />
            <button
              type="button"
              role="tab"
              aria-selected={tab === "preview"}
              onPointerOver={handleTabPointerOver}
              onClick={() => setTab("preview")}
              className={`relative z-10 inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[1px] px-2.5 text-[11.5px] transition-colors duration-75 ${
                tab === "preview"
                  ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_0_0_1px_var(--ff-hairline)]"
                  : "text-assist hover:text-[var(--ff-fg)]"
              }`}
              style={{
                fontVariationSettings:
                  tab === "preview" ? "'wght' 580, 'opsz' 14" : "'wght' 440, 'opsz' 14",
              }}
            >
              <Eye className="size-3.5" />
              <span>{t.preview}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "code"}
              onPointerOver={handleTabPointerOver}
              onClick={() => setTab("code")}
              className={`relative z-10 inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[1px] px-2.5 text-[11.5px] transition-colors duration-75 ${
                tab === "code"
                  ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_0_0_1px_var(--ff-hairline)]"
                  : "text-assist hover:text-[var(--ff-fg)]"
              }`}
              style={{
                fontVariationSettings:
                  tab === "code" ? "'wght' 580, 'opsz' 14" : "'wght' 440, 'opsz' 14",
              }}
            >
              <Code2 className="size-3.5" />
              <span>{t.code}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={copied ? t.copied : t.copyAria}
            className="ff-btn ff-btn-ghost h-6 px-2 text-[11.5px]"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <span className="relative inline-grid size-3.5 place-items-center">
              <Copy
                className={`col-start-1 row-start-1 size-3.5 ${
                  copied ? "scale-75 opacity-0" : "scale-100 opacity-100"
                }`}
              />
              <Check
                className={`col-start-1 row-start-1 size-3.5 text-primary ${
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

        {tab === "preview" ? (
          <div
            className={`pp-demo-stage flex min-h-[148px] flex-wrap items-center justify-center gap-3 px-6 py-10 ${className}`}
          >
            {children}
          </div>
        ) : (
          <div className="bg-[var(--ff-surface-1)]">
            <Suspense fallback={<CodeFallback code={trimmedCode} />}>
              <ShikiCodeBlock code={trimmedCode} lang={lang} />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
