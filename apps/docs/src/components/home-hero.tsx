import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { THEME_PRESETS } from "@palmpay/ui";
import { FluidLatticeBg } from "@/components/fluid-lattice-bg";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { buildInstallPrompt } from "@/lib/install-prompt";
import { formatModKey, useIsMac } from "@/lib/platform";
import { useDocTheme } from "@/lib/theme-store";

export interface HomeHeroProps {
  lang?: string;
}

type SnippetMode = "prompt" | "cli" | "css";

interface CopyText {
  eyebrow: string;
  desc: string;
  copyIdle: string;
  copyDone: string;
  copyFailed: string;
  docsCta: string;
  commandCta: string;
  specBase: string;
  specTheme: string;
  specOklab: string;
  switchLangLabel: string;
  switchLangHref: string;
}

const COPY: Record<"zh" | "en", CopyText> = {
  zh: {
    eyebrow: "AI-Ready Design System",
    desc: "面向 PalmPay 中后台的轻量 React 组件库。把下面的安装提示词直接交给 AI 编程助手，一步完成依赖、语义 Token 与主题接入。",
    copyIdle: "复制 AI 安装提示词",
    copyDone: "已复制",
    copyFailed: "复制失败，请手动复制",
    docsCta: "阅读文档",
    commandCta: "指令面板",
    specBase: "Base UI 无样式原语",
    specTheme: "6 套业务线主题色",
    specOklab: "oklab 原生亮暗双模",
    switchLangLabel: "EN",
    switchLangHref: "/en",
  },
  en: {
    eyebrow: "AI-Ready Design System",
    desc: "Refined React primitives for PalmPay admin consoles. Copy the install prompt below so your AI coding agent wires up packages, tokens, and themes in one step.",
    copyIdle: "Copy install prompt",
    copyDone: "Copied",
    copyFailed: "Copy failed — please copy manually",
    docsCta: "Documentation",
    commandCta: "Commands",
    specBase: "Headless Base UI",
    specTheme: "6 Business Accents",
    specOklab: "oklab Light & Dark",
    switchLangLabel: "中文",
    switchLangHref: "/zh",
  },
};

const MODE_TABS: readonly { id: SnippetMode; label: string; keyHint: string }[] = [
  { id: "prompt", label: "AI Prompt", keyHint: "1" },
  { id: "cli", label: "pnpm", keyHint: "2" },
  { id: "css", label: "tokens.css", keyHint: "3" },
];

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <rect x="8.5" y="8.5" width="11" height="11" />
      <path d="M5.5 15.5H4.5V4.5H15.5V5.5" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M3.5 11.5L9 17L20.5 5.5" />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 12h16M13.5 5.5L20 12l-6.5 6.5" />
    </svg>
  );
}

function ArrowUpRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

export function HomeHero({ lang = "zh" }: HomeHeroProps) {
  const locale = lang === "en" ? "en" : "zh";
  const t = COPY[locale];
  const { settings, searchOpen, shortcutsOpen, setSearchOpen, showToast } = useDocsSettings();
  const { themeState } = useDocTheme();
  const isMac = useIsMac();

  const [mode, setMode] = useState<SnippetMode>("prompt");
  const [primaryCopied, setPrimaryCopied] = useState(false);
  const [miniCopied, setMiniCopied] = useState(false);
  const [cardPulse, setCardPulse] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const instrumentRef = useRef<HTMLDivElement>(null);
  const tabGroupRef = useRef<HTMLDivElement>(null);
  const hoverPillRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<SnippetMode, HTMLButtonElement | null>>({
    prompt: null,
    cli: null,
    css: null,
  });

  const primaryTimerRef = useRef<number | null>(null);
  const miniTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  const installPromptText = buildInstallPrompt({ settings, themeState });

  // Spatial continuity: glide active pill under selected tab
  useLayoutEffect(() => {
    const group = tabGroupRef.current;
    const activePill = activePillRef.current;
    const btn = tabButtonRefs.current[mode];
    if (!group || !activePill || !btn) return;
    const gRect = group.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    activePill.style.width = `${bRect.width}px`;
    activePill.style.height = `${bRect.height}px`;
    activePill.style.transform = `translate3d(${bRect.left - gRect.left}px, ${bRect.top - gRect.top}px, 0)`;
    activePill.style.opacity = "1";
  }, [mode]);

  const triggerCardAndLatticeFeedback = useCallback(() => {
    setPulseCount((c) => c + 1);
    setCardPulse(true);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => setCardPulse(false), 220);
  }, []);

  const handlePrimaryCopy = useCallback(async () => {
    const ok = await copyToClipboard(installPromptText);
    if (!ok) {
      showToast({ label: t.copyFailed, tone: "error" });
      return;
    }
    setPrimaryCopied(true);
    triggerCardAndLatticeFeedback();

    if (primaryTimerRef.current !== null) {
      window.clearTimeout(primaryTimerRef.current);
    }
    primaryTimerRef.current = window.setTimeout(() => setPrimaryCopied(false), 2200);
  }, [installPromptText, showToast, t.copyFailed, triggerCardAndLatticeFeedback]);

  const handleMiniCopy = useCallback(async () => {
    const content =
      mode === "prompt"
        ? installPromptText
        : mode === "cli"
          ? "pnpm add @palmpay/ui"
          : '@import "tailwindcss";\n@import "@palmpay/ui/tokens.css";';
    const ok = await copyToClipboard(content);
    if (!ok) {
      showToast({ label: t.copyFailed, tone: "error" });
      return;
    }
    setMiniCopied(true);
    triggerCardAndLatticeFeedback();

    if (miniTimerRef.current !== null) {
      window.clearTimeout(miniTimerRef.current);
    }
    miniTimerRef.current = window.setTimeout(() => setMiniCopied(false), 2200);
  }, [installPromptText, mode, showToast, t.copyFailed, triggerCardAndLatticeFeedback]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (searchOpen || shortcutsOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "c") {
        void handlePrimaryCopy();
      } else if (key === "1") {
        setMode("prompt");
      } else if (key === "2") {
        setMode("cli");
      } else if (key === "3") {
        setMode("css");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (primaryTimerRef.current !== null) window.clearTimeout(primaryTimerRef.current);
      if (miniTimerRef.current !== null) window.clearTimeout(miniTimerRef.current);
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    };
  }, [handlePrimaryCopy, searchOpen, shortcutsOpen]);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const order: SnippetMode[] = ["prompt", "cli", "css"];
    const idx = order.indexOf(mode);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = order[(idx + 1) % order.length];
      setMode(next);
      tabButtonRefs.current[next]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = order[(idx - 1 + order.length) % order.length];
      setMode(next);
      tabButtonRefs.current[next]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      setMode(order[0]);
      tabButtonRefs.current[order[0]]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      const last = order[order.length - 1];
      setMode(last);
      tabButtonRefs.current[last]?.focus();
    }
  };

  const handleInstrumentPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = instrumentRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
    el.style.setProperty("--glow-o", "1");
  };

  const handleInstrumentPointerLeave = () => {
    const el = instrumentRef.current;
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

  const activePresetLabel =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].label : "Custom";

  const activePresetHex =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].light : themeState.light;

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[var(--ff-bg)] px-6 py-16 text-[var(--ff-fg)]">
      {/* Full-viewport interactive spring-damped Fluid Lattice & live coordinate telemetry */}
      <FluidLatticeBg
        pulseCount={pulseCount}
        statusRight={`${activePresetLabel} · ${activePresetHex}`}
      />

      {/* Prompt-First Instrument Hero */}
      <div className="relative z-10 flex w-full max-w-[700px] flex-col">
        {/* Eyebrow */}
        <div className="ff-reveal mb-3.5 inline-flex items-center gap-2 font-mono text-[11px] text-assist">
          <span className="size-1.5 shrink-0 rounded-[1px] bg-primary" />
          <span>@palmpay/ui</span>
          <span aria-hidden="true">·</span>
          <span>{t.eyebrow}</span>
        </div>

        {/* Display Title */}
        <h1
          className="ff-reveal text-[34px] leading-[1.08] tracking-[-0.032em] text-[var(--ff-fg)] sm:text-[38px]"
          style={{
            animationDelay: "45ms",
            fontVariationSettings: "'wght' 680, 'opsz' 32",
          }}
        >
          Palm UI
        </h1>

        {/* Concise Description */}
        <p
          className="ff-reveal mt-3 max-w-[560px] text-[14px] leading-[22px] text-normal"
          style={{ animationDelay: "90ms" }}
        >
          {t.desc}
        </p>

        {/* Primary Action Row */}
        <div
          className="ff-reveal mt-5 flex flex-wrap items-center gap-2"
          style={{ animationDelay: "135ms" }}
        >
          <button
            type="button"
            onClick={() => void handlePrimaryCopy()}
            data-copied={primaryCopied ? "true" : undefined}
            aria-live="polite"
            className="ff-btn ff-btn-primary"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <span className="relative inline-grid size-3.5 place-items-center">
              <CopyIcon
                className={`col-start-1 row-start-1 size-3.5 ${
                  primaryCopied ? "scale-75 opacity-0" : "scale-100 opacity-100"
                }`}
              />
              <CheckIcon
                className={`col-start-1 row-start-1 size-3.5 ${
                  primaryCopied ? "scale-100 opacity-100" : "scale-75 opacity-0"
                }`}
              />
            </span>
            <span className="inline-grid items-center justify-items-start">
              <span
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-150 ${
                  primaryCopied ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100"
                }`}
              >
                {t.copyIdle}
              </span>
              <span
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-150 ${
                  primaryCopied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                }`}
              >
                {t.copyDone}
              </span>
            </span>
            <kbd className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-[1px] bg-current/15 px-1 font-mono text-[10px] leading-none opacity-80">
              C
            </kbd>
          </button>

          <Link
            to="/$lang/docs/$"
            params={{ lang: locale, _splat: "getting-started" }}
            className="ff-btn ff-btn-tint"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <span>{t.docsCta}</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ff-btn ff-btn-ghost text-assist hover:text-[var(--ff-fg)]"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <span>{t.commandCta}</span>
            <kbd className="inline-flex h-4 items-center rounded-[3px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1 font-mono text-[10px] leading-none text-[var(--ff-subtle)]">
              {formatModKey(isMac, "K")}
            </kbd>
          </button>
        </div>

        {/* Transparent Install Prompt Instrument Sheet */}
        <div
          ref={instrumentRef}
          data-pulse={cardPulse ? "true" : undefined}
          onPointerMove={handleInstrumentPointerMove}
          onPointerLeave={handleInstrumentPointerLeave}
          className="ff-instrument ff-reveal mt-7"
          style={{ animationDelay: "180ms" }}
        >
          <div className="relative overflow-hidden rounded-[1px] bg-[var(--ff-surface-3)] backdrop-blur-md">
            {/* Sheet Header */}
            <div className="flex h-[38px] items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/85 pr-2 pl-2">
              {/* Proximity Hover + Sliding Active Mode Tabs */}
              <div
                ref={tabGroupRef}
                role="tablist"
                tabIndex={-1}
                aria-label="Install snippet mode"
                onKeyDown={handleTabKeyDown}
                onPointerLeave={handleTabGroupPointerLeave}
                className="relative inline-flex items-center gap-0.5"
              >
                <div
                  ref={hoverPillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-0 rounded-[1px] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
                />
                <div
                  ref={activePillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-[1] rounded-[1px] bg-[var(--ff-surface-2)] opacity-0 shadow-[0_0_0_1px_var(--ff-hairline)] transition-[transform,width,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                {MODE_TABS.map((tab) => {
                  const isActive = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabButtonRefs.current[tab.id] = el;
                      }}
                      type="button"
                      role="tab"
                      tabIndex={isActive ? 0 : -1}
                      aria-selected={isActive}
                      onPointerOver={handleTabPointerOver}
                      onClick={() => setMode(tab.id)}
                      className={`relative z-10 inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[1px] px-2.5 text-[11.5px] outline-none transition-colors duration-75 focus-visible:ring-1 focus-visible:ring-primary ${
                        isActive ? "text-[var(--ff-fg)]" : "text-assist hover:text-[var(--ff-fg)]"
                      }`}
                      style={{
                        fontVariationSettings: isActive
                          ? "'wght' 580, 'opsz' 14"
                          : "'wght' 440, 'opsz' 14",
                      }}
                    >
                      <span>{tab.label}</span>
                      <span
                        aria-hidden="true"
                        className="hidden font-mono text-[9.5px] opacity-45 sm:inline"
                      >
                        {tab.keyHint}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Utility Links inside Sheet */}
              <div className="flex items-center gap-1">
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="ff-btn ff-btn-ghost h-6 px-2 text-[11px]"
                >
                  <span aria-hidden="true" className="ff-btn-bg" />
                  <span>llms.txt</span>
                  <ArrowUpRightIcon className="size-3" />
                </a>

                <button
                  type="button"
                  onClick={() => void handleMiniCopy()}
                  aria-label={miniCopied ? "Copied snippet" : "Copy snippet"}
                  className="ff-btn ff-btn-ghost size-6 p-0"
                >
                  <span aria-hidden="true" className="ff-btn-bg" />
                  <span className="relative inline-grid size-3.5 place-items-center">
                    <CopyIcon
                      className={`col-start-1 row-start-1 size-3.5 ${
                        miniCopied ? "scale-75 opacity-0" : "scale-100 opacity-100"
                      }`}
                    />
                    <CheckIcon
                      className={`col-start-1 row-start-1 size-3.5 text-primary ${
                        miniCopied ? "scale-100 opacity-100" : "scale-75 opacity-0"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>

            {/* Monospace Snippet Body */}
            <div className="flex min-h-[122px] flex-col justify-center gap-1 px-4 py-4 font-mono text-[12px] leading-[21px] text-normal sm:px-[18px]">
              {mode === "prompt" && (
                <>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      01
                    </span>
                    <span>
                      <span className="font-medium text-[var(--ff-fg)]">
                        Install and configure Palm UI
                      </span>{" "}
                      (<span className="font-medium text-primary">@palmpay/ui</span>) in this
                      project:
                    </span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      02
                    </span>
                    <span>
                      1. Run{" "}
                      <span className="font-medium text-[var(--ff-fg)]">pnpm add @palmpay/ui</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      03
                    </span>
                    <span>
                      2. Import{" "}
                      <span className="font-medium text-primary">@palmpay/ui/tokens.css</span> after{" "}
                      <span className="text-assist">@import &quot;tailwindcss&quot;;</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      04
                    </span>
                    <span>
                      3. Wrap root with{" "}
                      <span className="font-medium text-[var(--ff-fg)]">
                        &lt;ConfigProvider&gt;
                      </span>{" "}
                      and reference <span className="font-medium text-primary">/llms.txt</span>
                    </span>
                  </div>
                </>
              )}

              {mode === "cli" && (
                <>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      01
                    </span>
                    <span className="text-assist">
                      # Install package from internal npm registry
                    </span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      02
                    </span>
                    <span>
                      <span className="font-medium text-primary">pnpm</span>{" "}
                      <span className="font-medium text-[var(--ff-fg)]">add @palmpay/ui</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      03
                    </span>
                    <span className="text-assist">
                      # Includes Base UI primitives, tokens.css &amp; TypeScript types
                    </span>
                  </div>
                </>
              )}

              {mode === "css" && (
                <>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      01
                    </span>
                    <span className="text-assist">{"/* app/globals.css */"}</span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      02
                    </span>
                    <span>
                      <span className="font-medium text-[var(--ff-fg)]">@import</span>{" "}
                      <span className="text-assist">&quot;tailwindcss&quot;</span>;
                    </span>
                  </div>
                  <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                    <span className="pp-tabular-nums text-[10.5px] text-assist/70 select-none">
                      03
                    </span>
                    <span>
                      <span className="font-medium text-[var(--ff-fg)]">@import</span>{" "}
                      <span className="font-medium text-primary">
                        &quot;@palmpay/ui/tokens.css&quot;
                      </span>
                      ;
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Spec Strip */}
        <div
          className="ff-reveal mt-4 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-assist"
          style={{ animationDelay: "220ms" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span>{t.specBase}</span>
            <span aria-hidden="true" className="size-[3px] rounded-full bg-assist/50" />
            <span>{t.specTheme}</span>
            <span aria-hidden="true" className="size-[3px] rounded-full bg-assist/50" />
            <span>{t.specOklab}</span>
          </div>

          <Link
            to="/$lang"
            params={{ lang: locale === "zh" ? "en" : "zh" }}
            className="font-mono text-[11px] text-assist transition-colors hover:text-[var(--ff-fg)]"
          >
            {t.switchLangLabel}
          </Link>
        </div>
      </div>
    </main>
  );
}
