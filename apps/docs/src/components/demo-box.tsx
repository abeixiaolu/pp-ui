"use client";

import { Suspense, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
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
      className={`shiki m-0 overflow-x-auto bg-transparent py-4 font-mono text-[13px] leading-relaxed ${className}`}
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
    <pre className="m-0 overflow-x-auto bg-transparent px-4 py-4 font-mono text-[13px] leading-relaxed text-main">
      <code>{code}</code>
    </pre>
  );
}

export function DemoBox({ children, code, lang = "tsx", locale, className = "" }: DemoBoxProps) {
  const pathname = usePathname();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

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
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  };

  if (!trimmedCode) {
    return (
      <div
        className={`not-prose pp-demo-stage my-5 flex min-h-[120px] flex-wrap items-center gap-3 rounded-xl border border-edge-disable p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-edge-disable bg-container shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-edge-disable bg-fill-disable/75 px-3 py-2">
        <div
          className="inline-flex items-center gap-0.5 rounded-lg bg-fill-normal/90 p-0.5"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "preview"}
            onClick={() => setTab("preview")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
              tab === "preview"
                ? "bg-container text-main shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                : "text-assist hover:text-main"
            }`}
          >
            <Eye className="size-3.5" />
            <span>{t.preview}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "code"}
            onClick={() => setTab("code")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
              tab === "code"
                ? "bg-container text-main shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                : "text-assist hover:text-main"
            }`}
          >
            <Code2 className="size-3.5" />
            <span>{t.code}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? t.copied : t.copyAria}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-assist transition-colors hover:bg-fill-hover hover:text-main"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-success" />
              <span className="text-success">{t.copied}</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>{t.copy}</span>
            </>
          )}
        </button>
      </div>

      {tab === "preview" ? (
        <div
          className={`pp-demo-stage flex min-h-[128px] flex-wrap items-center gap-3 px-6 py-8 ${className}`}
        >
          {children}
        </div>
      ) : (
        <div className="bg-fill-disable/60 dark:bg-[#141418]">
          <Suspense fallback={<CodeFallback code={trimmedCode} />}>
            <ShikiCodeBlock code={trimmedCode} lang={lang} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
