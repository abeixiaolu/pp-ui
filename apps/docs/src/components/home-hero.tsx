import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Button,
  DEFAULT_THEME_PRESET,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  resolveThemeCss,
  type ThemePreset,
} from "@palmpay/ui";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { FluidLatticeBg } from "@/components/fluid-lattice-bg";
import { PalmLogoMark } from "@/components/palm-logo";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings, type AppearanceMode, type ShapePreset } from "@/lib/docs-settings";
import { buildInstallPrompt } from "@/lib/install-prompt";
import { formatModKey, useIsMac } from "@/lib/platform";
import { useDocTheme } from "@/lib/theme-store";

export interface HomeHeroProps {
  lang?: string;
}

type SnippetMode = "prompt" | "cli" | "css";

interface CopyText {
  eyebrow: string;
  headlineSub: string;
  desc: string;
  copyIdle: string;
  copyDone: string;
  copyFailed: string;
  docsCta: string;
  componentsCta: string;
  navDocs: string;
  navComponents: string;
  navTokens: string;
  commandCta: string;
  specBase: string;
  specTheme: string;
  specOklab: string;
  switchLangLabel: string;
  consoleTag: string;
  consoleTitle: string;
  payoutBtnIdle: string;
  payoutBtnLoading: string;
  payoutBtnDone: string;
  batchBtn: string;
  auditBtn: string;
  themeEngineTitle: string;
  themeEngineSub: string;
  densityDefault: string;
  densityCompact: string;
}

const COPY: Record<"zh" | "en", CopyText> = {
  zh: {
    eyebrow: "AI-Ready Design System · Base UI + Tailwind v4",
    headlineSub: "为现代金融中后台而生的精密组件体系",
    desc: "依托无头 Base UI 原语、oklab 感知色彩引擎与 6 套业务线语义 Token。将下方安装提示词交给 AI 编程助手，一步完成依赖、主题与无障碍接入。",
    copyIdle: "复制 AI 安装提示词",
    copyDone: "已复制提示词",
    copyFailed: "复制失败，请手动复制",
    docsCta: "快速开始",
    componentsCta: "浏览组件",
    navDocs: "指南",
    navComponents: "组件",
    navTokens: "设计 Token",
    commandCta: "搜索与指令",
    specBase: "Base UI 无障碍原语",
    specTheme: "6 套业务线品牌色",
    specOklab: "oklab 原生亮暗双模",
    switchLangLabel: "EN",
    consoleTag: "LIVE COMPONENT STAGE",
    consoleTitle: "跨境商户实时清算台",
    payoutBtnIdle: "批准清算",
    payoutBtnLoading: "清算签名中...",
    payoutBtnDone: "已完成清算",
    batchBtn: "新建批次",
    auditBtn: "风控校验",
    themeEngineTitle: "oklab 实时感知色彩矩阵",
    themeEngineSub: "点击切换业务线品牌色，全站组件、阴影高光与背景晶格同步响应",
    densityDefault: "标准",
    densityCompact: "紧凑",
  },
  en: {
    eyebrow: "AI-Ready Design System · Base UI + Tailwind v4",
    headlineSub: "Precision React primitives for modern fintech consoles",
    desc: "Built on headless Base UI primitives, an oklab perceptual color engine, and 6 business accent tokens. Hand the install prompt below to your AI coding agent for one-step setup.",
    copyIdle: "Copy install prompt",
    copyDone: "Prompt copied",
    copyFailed: "Copy failed — please copy manually",
    docsCta: "Get Started",
    componentsCta: "Components",
    navDocs: "Guide",
    navComponents: "Components",
    navTokens: "Tokens",
    commandCta: "Search",
    specBase: "Headless Base UI",
    specTheme: "6 Business Accents",
    specOklab: "oklab Light & Dark",
    switchLangLabel: "中文",
    consoleTag: "LIVE COMPONENT STAGE",
    consoleTitle: "Merchant Settlement Console",
    payoutBtnIdle: "Approve Payout",
    payoutBtnLoading: "Signing batch...",
    payoutBtnDone: "Payout Settled",
    batchBtn: "New Batch",
    auditBtn: "Risk Check",
    themeEngineTitle: "oklab Perceptual Accent Matrix",
    themeEngineSub:
      "Switch business accents live — components, specular shadows, and lattice adapt",
    densityDefault: "Default",
    densityCompact: "Compact",
  },
};

const MODE_TABS: readonly { id: SnippetMode; label: string; keyHint: string }[] = [
  { id: "prompt", label: "AI Prompt", keyHint: "1" },
  { id: "cli", label: "pnpm", keyHint: "2" },
  { id: "css", label: "tokens.css", keyHint: "3" },
];

const SHAPE_CYCLE: readonly { id: ShapePreset; labelZh: string; labelEn: string }[] = [
  { id: "sharp", labelZh: "直角", labelEn: "Sharp" },
  { id: "default", labelZh: "标准", labelEn: "Default" },
  { id: "rounded", labelZh: "圆润", labelEn: "Rounded" },
  { id: "pill", labelZh: "胶囊", labelEn: "Pill" },
];

const APPEARANCE_ORDER: AppearanceMode[] = ["system", "light", "dark"];

function updateSpotlight(el: HTMLDivElement | null, event: React.PointerEvent<HTMLDivElement>) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  el.style.setProperty("--glow-o", "1");
}

function clearSpotlight(el: HTMLDivElement | null) {
  if (!el) return;
  el.style.setProperty("--glow-o", "0");
}

export function HomeHero({ lang = "zh" }: HomeHeroProps) {
  const locale = lang === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const t = COPY[locale];
  const {
    settings,
    setAppearance,
    setShape,
    setDensity,
    searchOpen,
    shortcutsOpen,
    setSearchOpen,
    showToast,
  } = useDocsSettings();
  const { themeState, commitTheme } = useDocTheme();
  const isMac = useIsMac();

  const [mode, setMode] = useState<SnippetMode>("prompt");
  const [primaryCopied, setPrimaryCopied] = useState(false);
  const [miniCopied, setMiniCopied] = useState(false);
  const [cardPulse, setCardPulse] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const [payoutState, setPayoutState] = useState<"idle" | "loading" | "settled">("idle");
  const [ledgerStep, setLedgerStep] = useState(0);

  const instrumentRef = useRef<HTMLDivElement>(null);
  const stageCardRef = useRef<HTMLDivElement>(null);
  const tabGroupRef = useRef<HTMLDivElement>(null);
  const hoverPillRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const successCheckRef = useRef<HTMLSpanElement>(null);
  const tabButtonRefs = useRef<Record<SnippetMode, HTMLButtonElement | null>>({
    prompt: null,
    cli: null,
    css: null,
  });

  const primaryTimerRef = useRef<number | null>(null);
  const miniTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const payoutTimerRef = useRef<number | null>(null);

  const installPromptText = buildInstallPrompt({ settings, themeState });

  const LEDGER_AMOUNTS = ["₦ 12,480,950.00", "₦ 18,905,400.00", "₦ 24,112,880.50"] as const;
  const LEDGER_RATES = ["1,542.09", "1,538.45", "1,546.80"] as const;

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

  const handleSelectAccent = useCallback(
    (preset: ThemePreset, viaKeyboard = false) => {
      commitTheme({ type: "preset", value: preset });
      setPulseCount((c) => c + 1);
      if (viaKeyboard) {
        showToast(
          "A",
          isZh ? `主题色：${THEME_PRESETS[preset].label}` : `Accent: ${THEME_PRESETS[preset].label}`
        );
      }
    },
    [commitTheme, isZh, showToast]
  );

  const handleToggleDark = useCallback(() => {
    const isCurrentlyDark =
      typeof document !== "undefined" && document.documentElement.classList.contains("dark");
    setAppearance(isCurrentlyDark ? "light" : "dark");
  }, [setAppearance]);

  const handleApprovePayout = useCallback(() => {
    if (payoutState === "loading") return;
    if (payoutState === "settled") {
      setPayoutState("idle");
      setLedgerStep((s) => (s + 1) % LEDGER_AMOUNTS.length);
      return;
    }
    setPayoutState("loading");
    if (payoutTimerRef.current !== null) {
      window.clearTimeout(payoutTimerRef.current);
    }
    payoutTimerRef.current = window.setTimeout(() => {
      setPayoutState("settled");
      setPulseCount((c) => c + 1);
      window.requestAnimationFrame(() => {
        const el = successCheckRef.current;
        if (!el) return;
        el.setAttribute("data-state", "out");
        void el.offsetWidth;
        el.setAttribute("data-state", "in");
      });
    }, 820);
  }, [LEDGER_AMOUNTS.length, payoutState]);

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
      } else if (key === "t") {
        event.preventDefault();
        const nextIdx =
          (APPEARANCE_ORDER.indexOf(settings.appearance) + 1) % APPEARANCE_ORDER.length;
        setAppearance(APPEARANCE_ORDER[nextIdx], true);
      } else if (key === "a") {
        event.preventDefault();
        const currentPreset =
          themeState.type === "preset" ? themeState.value : DEFAULT_THEME_PRESET;
        const nextIdx = (THEME_PRESET_ORDER.indexOf(currentPreset) + 1) % THEME_PRESET_ORDER.length;
        handleSelectAccent(THEME_PRESET_ORDER[nextIdx], true);
      } else if (key === "r") {
        event.preventDefault();
        const order: ShapePreset[] = ["sharp", "default", "rounded", "pill"];
        const nextIdx = (order.indexOf(settings.shape) + 1) % order.length;
        setShape(order[nextIdx], true);
      } else if (key === "s") {
        event.preventDefault();
        setDensity(settings.density === "default" ? "compact" : "default", true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    handlePrimaryCopy,
    handleSelectAccent,
    searchOpen,
    setAppearance,
    setDensity,
    setShape,
    settings.appearance,
    settings.density,
    settings.shape,
    shortcutsOpen,
    themeState,
  ]);

  useEffect(() => {
    return () => {
      if (primaryTimerRef.current !== null) window.clearTimeout(primaryTimerRef.current);
      if (miniTimerRef.current !== null) window.clearTimeout(miniTimerRef.current);
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
      if (payoutTimerRef.current !== null) window.clearTimeout(payoutTimerRef.current);
    };
  }, []);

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

  const activePresetKey: ThemePreset =
    themeState.type === "preset" ? themeState.value : DEFAULT_THEME_PRESET;
  const activePresetLabel =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].label : "Custom";
  const activePresetHex =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].light : themeState.light;

  const isDarkAppearance = settings.appearance === "dark";

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[var(--ff-bg)] text-[var(--ff-fg)]">
      {/* Full-viewport interactive spring-damped Fluid Lattice & live constellation threads */}
      <FluidLatticeBg
        pulseCount={pulseCount}
        statusRight={`${activePresetLabel} · ${activePresetHex}`}
      />

      {/* ====================================================================
          FLOATING PRECISION TOP NAVIGATION BAR
         ==================================================================== */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1180px] items-center justify-between px-5 pt-4 sm:px-8 sm:pt-5">
        <div className="flex items-center gap-6">
          <Link
            to="/$lang"
            params={{ lang: locale }}
            className="group inline-flex items-center gap-2.5 outline-none"
          >
            <PalmLogoMark className="size-7 transition-transform duration-200 group-hover:scale-105" />
            <div className="flex items-center gap-2">
              <span
                className="text-[14.5px] tracking-[-0.018em] text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 650, 'opsz' 18" }}
              >
                Palm UI
              </span>
              <span className="hidden rounded-full border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ff-subtle)] backdrop-blur-sm sm:inline-flex">
                v0.1
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-full border border-[var(--ff-hairline)] bg-[var(--ff-surface-3)] p-1 shadow-[var(--ff-shadow-surface-2)] backdrop-blur-md md:flex"
          >
            <Link
              to="/$lang/docs/$"
              params={{ lang: locale, _splat: "getting-started" }}
              className="rounded-full px-3 py-1 text-[12.5px] text-[var(--ff-muted)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
            >
              {t.navDocs}
            </Link>
            <Link
              to="/$lang/docs/$"
              params={{ lang: locale, _splat: "components/button" }}
              className="rounded-full px-3 py-1 text-[12.5px] text-[var(--ff-muted)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
            >
              {t.navComponents}
            </Link>
            <Link
              to="/$lang/docs/$"
              params={{ lang: locale, _splat: "tokens" }}
              className="rounded-full px-3 py-1 text-[12.5px] text-[var(--ff-muted)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
            >
              {t.navTokens}
            </Link>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[11.5px] text-[var(--ff-subtle)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
            >
              <span>llms.txt</span>
              <ArrowUpRight className="size-3" />
            </a>
          </nav>
        </div>

        {/* Right Studio Controls: Quick Accent Swatches, Search, Theme, Locale */}
        <div className="flex items-center gap-2">
          {/* Quick 6-Brand Accent Orbs */}
          <div className="hidden items-center gap-1.5 rounded-full border border-[var(--ff-hairline)] bg-[var(--ff-surface-3)] px-2.5 py-1.5 shadow-[var(--ff-shadow-surface-2)] backdrop-blur-md lg:flex">
            {THEME_PRESET_ORDER.map((preset) => {
              const cfg = THEME_PRESETS[preset];
              const selected = themeState.type === "preset" && themeState.value === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  title={`${cfg.label} (${cfg.light})`}
                  aria-label={cfg.label}
                  aria-pressed={selected}
                  onClick={() => handleSelectAccent(preset)}
                  className={`relative size-3.5 cursor-pointer rounded-full transition-transform duration-150 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selected
                      ? "scale-110 ring-2 ring-[var(--ff-fg)] ring-offset-2 ring-offset-[var(--ff-surface-2)]"
                      : "opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: resolveThemeCss(preset) }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ff-btn ff-btn-tint h-8 rounded-full! px-3 text-[12px]"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <Search className="size-3.5 text-[var(--ff-subtle)]" />
            <span className="hidden sm:inline">{t.commandCta}</span>
            <kbd className="ff-kbd">{formatModKey(isMac, "K")}</kbd>
          </button>

          <button
            type="button"
            onClick={handleToggleDark}
            title={isZh ? "切换明暗主题 (T)" : "Toggle Light / Dark (T)"}
            aria-label={isZh ? "切换明暗主题" : "Toggle Light / Dark"}
            className="ff-btn ff-btn-tint size-8 rounded-full! p-0"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <span className="t-icon-swap" data-state={isDarkAppearance ? "b" : "a"}>
              <span className="t-icon" data-icon="a">
                <Sun className="size-3.5" />
              </span>
              <span className="t-icon" data-icon="b">
                <Moon className="size-3.5" />
              </span>
            </span>
          </button>

          <Link
            to="/$lang"
            params={{ lang: locale === "zh" ? "en" : "zh" }}
            className="ff-btn ff-btn-tint h-8 rounded-full! px-2.5 font-mono text-[11.5px]"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <span>{t.switchLangLabel}</span>
          </Link>
        </div>
      </header>

      {/* ====================================================================
          HERO STUDIO GRID — Editorial Left + Live Fintech Component Stage Right
         ==================================================================== */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1180px] flex-1 items-center px-5 pt-8 pb-14 sm:px-8 lg:py-10">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: Display Typography, CTAs & AI Prompt Instrument */}
          <div className="flex flex-col lg:col-span-7">
            {/* Eyebrow Badge */}
            <div className="ff-reveal mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ff-hairline)] bg-[var(--ff-surface-3)] px-3 py-1 font-mono text-[11px] text-[var(--ff-muted)] shadow-[var(--ff-shadow-surface-2)] backdrop-blur-md">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              <span className="font-medium text-[var(--ff-fg)]">@palmpay/ui</span>
              <span aria-hidden="true" className="opacity-40">
                ·
              </span>
              <span className="truncate">{t.eyebrow}</span>
            </div>

            {/* Sculptural Display Headline */}
            <h1
              className="ff-reveal text-[40px] leading-[1.06] tracking-[-0.036em] text-[var(--ff-fg)] sm:text-[50px]"
              style={{
                animationDelay: "45ms",
                fontVariationSettings: "'wght' 740, 'opsz' 32",
              }}
            >
              <span>Palm UI</span>
              <span
                className="mt-2 block text-[22px] leading-[1.28] tracking-[-0.024em] text-[var(--ff-muted)] sm:text-[26px]"
                style={{ fontVariationSettings: "'wght' 560, 'opsz' 24" }}
              >
                {t.headlineSub}
              </span>
            </h1>

            {/* Editorial Description */}
            <p
              className="ff-reveal mt-4 max-w-[580px] text-[14.5px] leading-[23px] text-[var(--ff-muted)]"
              style={{ animationDelay: "90ms" }}
            >
              {t.desc}
            </p>

            {/* Primary Action Row */}
            <div
              className="ff-reveal mt-6 flex flex-wrap items-center gap-2.5"
              style={{ animationDelay: "135ms" }}
            >
              <button
                type="button"
                onClick={() => void handlePrimaryCopy()}
                data-copied={primaryCopied ? "true" : undefined}
                aria-live="polite"
                className="ff-btn ff-btn-primary h-9 px-3.5 text-[13px]"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <span className="t-icon-swap" data-state={primaryCopied ? "b" : "a"}>
                  <span className="t-icon" data-icon="a">
                    <Copy className="size-3.5" />
                  </span>
                  <span className="t-icon" data-icon="b">
                    <Check className="size-3.5" />
                  </span>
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
                <kbd className="ml-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-[4px] bg-white/18 px-1 font-mono text-[10px] leading-none text-white">
                  C
                </kbd>
              </button>

              <Link
                to="/$lang/docs/$"
                params={{ lang: locale, _splat: "components/button" }}
                className="ff-btn ff-btn-tint group h-9 px-3.5 text-[13px]"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <span>{t.componentsCta}</span>
                <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/$lang/docs/$"
                params={{ lang: locale, _splat: "getting-started" }}
                className="ff-btn ff-btn-ghost h-9 px-3 text-[13px]"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <span>{t.docsCta}</span>
              </Link>
            </div>

            {/* Concentric AI Install Prompt Instrument Sheet */}
            <div
              ref={instrumentRef}
              data-pulse={cardPulse ? "true" : undefined}
              onPointerMove={(e) => updateSpotlight(instrumentRef.current, e)}
              onPointerLeave={() => clearSpotlight(instrumentRef.current)}
              className="ff-instrument ff-reveal mt-7"
              style={{ animationDelay: "180ms" }}
            >
              <div className="ff-instrument-inner relative overflow-hidden bg-[var(--ff-surface-3)] backdrop-blur-xl">
                {/* Sheet Header */}
                <div className="flex h-10 items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/85 px-2.5">
                  {/* Sliding Active Mode Tabs */}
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
                      className="pointer-events-none absolute top-0 left-0 z-0 rounded-[min(var(--ff-radius),6px)] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
                    />
                    <div
                      ref={activePillRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 z-[1] rounded-[min(var(--ff-radius),6px)] bg-[var(--ff-surface-2)] opacity-0 shadow-[var(--ff-shadow-surface-2)] transition-[transform,width,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                          className={`relative z-10 inline-flex h-[27px] cursor-pointer items-center gap-1.5 rounded-[min(var(--ff-radius),6px)] px-2.5 text-[11.5px] outline-none transition-colors duration-75 focus-visible:ring-1 focus-visible:ring-primary ${
                            isActive
                              ? "text-[var(--ff-fg)]"
                              : "text-assist hover:text-[var(--ff-fg)]"
                          }`}
                          style={{
                            fontVariationSettings: isActive
                              ? "'wght' 580, 'opsz' 14"
                              : "'wght' 450, 'opsz' 14",
                          }}
                        >
                          {tab.id === "prompt" && <Sparkles className="size-3 text-primary" />}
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

                  {/* Live Config Pill + Copy Button */}
                  <div className="flex items-center gap-1.5">
                    <span className="hidden items-center gap-1.5 rounded-full border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/80 px-2 py-0.5 font-mono text-[10px] text-[var(--ff-subtle)] sm:inline-flex">
                      <span className="size-1.5 rounded-full bg-primary" />
                      <span>{activePresetKey}</span>
                      <span className="opacity-40">·</span>
                      <span>{settings.density}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => void handleMiniCopy()}
                      aria-label={miniCopied ? "Copied snippet" : "Copy snippet"}
                      className="ff-btn ff-btn-ghost size-7 p-0"
                    >
                      <span aria-hidden="true" className="ff-btn-bg" />
                      <span className="t-icon-swap" data-state={miniCopied ? "b" : "a"}>
                        <span className="t-icon" data-icon="a">
                          <Copy className="size-3.5" />
                        </span>
                        <span className="t-icon" data-icon="b">
                          <Check className="size-3.5 text-primary" />
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* Monospace Snippet Body */}
                <div className="flex min-h-[132px] flex-col justify-center gap-1.5 px-4 py-4 font-mono text-[12px] leading-[21px] text-normal sm:px-5">
                  {mode === "prompt" && (
                    <>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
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
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          02
                        </span>
                        <span>
                          1. Run{" "}
                          <span className="font-medium text-[var(--ff-fg)]">
                            pnpm add @palmpay/ui
                          </span>
                        </span>
                      </div>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          03
                        </span>
                        <span>
                          2. Import{" "}
                          <span className="font-medium text-primary">@palmpay/ui/tokens.css</span>{" "}
                          after{" "}
                          <span className="text-assist">@import &quot;tailwindcss&quot;;</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          04
                        </span>
                        <span>
                          3. Wrap root with{" "}
                          <span className="font-medium text-[var(--ff-fg)]">
                            &lt;ConfigProvider theme=&quot;{activePresetKey}&quot; density=&quot;
                            {settings.density}&quot;&gt;
                          </span>
                        </span>
                      </div>
                    </>
                  )}

                  {mode === "cli" && (
                    <>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          01
                        </span>
                        <span className="text-assist">
                          # Install from internal registry (tree-shakeable ESM + CJS)
                        </span>
                      </div>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          02
                        </span>
                        <span>
                          <span className="font-medium text-primary">pnpm</span>{" "}
                          <span className="font-medium text-[var(--ff-fg)]">add @palmpay/ui</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          03
                        </span>
                        <span className="text-assist">
                          # Ships Base UI headless primitives, tokens.css &amp; full TypeScript
                          types
                        </span>
                      </div>
                    </>
                  )}

                  {mode === "css" && (
                    <>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          01
                        </span>
                        <span className="text-assist">{"/* app/globals.css */"}</span>
                      </div>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
                          02
                        </span>
                        <span>
                          <span className="font-medium text-[var(--ff-fg)]">@import</span>{" "}
                          <span className="text-assist">&quot;tailwindcss&quot;</span>;
                        </span>
                      </div>
                      <div className="grid grid-cols-[22px_1fr] items-baseline gap-2.5">
                        <span className="pp-tabular-nums text-[10.5px] text-assist/65 select-none">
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

            {/* Quiet Architecture Spec Strip */}
            <div
              className="ff-reveal mt-4 flex flex-wrap items-center gap-3 text-[12px] text-assist"
              style={{ animationDelay: "220ms" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-primary" />
                <span>{t.specBase}</span>
              </span>
              <span aria-hidden="true" className="size-[3px] rounded-full bg-assist/50" />
              <span className="inline-flex items-center gap-1.5">
                <Zap className="size-3.5 text-primary" />
                <span>{t.specTheme}</span>
              </span>
              <span aria-hidden="true" className="size-[3px] rounded-full bg-assist/50" />
              <span>{t.specOklab}</span>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Interactive Component & Fintech Theme Studio */}
          <div
            className="ff-reveal flex flex-col gap-3.5 lg:col-span-5"
            style={{ animationDelay: "150ms" }}
          >
            {/* Card 1: Live Fintech Settlement Console showcasing real @palmpay/ui Components */}
            <div
              ref={stageCardRef}
              onPointerMove={(e) => updateSpotlight(stageCardRef.current, e)}
              onPointerLeave={() => clearSpotlight(stageCardRef.current)}
              className="ff-instrument"
            >
              <div className="ff-instrument-inner overflow-hidden bg-[var(--ff-surface-3)] backdrop-blur-xl">
                {/* Console Top Bar */}
                <div className="flex items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/85 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-success" />
                    <span className="font-mono text-[10.5px] font-medium tracking-[0.05em] text-[var(--ff-subtle)]">
                      {t.consoleTag}
                    </span>
                  </div>

                  {/* Instant Density & Radius Micro-Toggles */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setDensity(settings.density === "default" ? "compact" : "default")
                      }
                      title={isZh ? "切换组件密度 (S)" : "Toggle component density (S)"}
                      className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[min(var(--ff-radius),6px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] px-2 text-[11px] text-[var(--ff-muted)] transition-colors hover:border-[var(--ff-hairline-strong)] hover:text-[var(--ff-fg)]"
                    >
                      <Layers className="size-3 text-primary" />
                      <span>
                        {settings.density === "compact" ? t.densityCompact : t.densityDefault}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const order: ShapePreset[] = ["sharp", "default", "rounded", "pill"];
                        const next = order[(order.indexOf(settings.shape) + 1) % order.length];
                        setShape(next);
                      }}
                      title={isZh ? "循环切换圆角 (R)" : "Cycle border radius (R)"}
                      className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[min(var(--ff-radius),6px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] px-2 text-[11px] text-[var(--ff-muted)] transition-colors hover:border-[var(--ff-hairline-strong)] hover:text-[var(--ff-fg)]"
                    >
                      <span>
                        {
                          SHAPE_CYCLE.find((s) => s.id === settings.shape)?.[
                            isZh ? "labelZh" : "labelEn"
                          ]
                        }
                      </span>
                    </button>
                  </div>
                </div>

                {/* Live Component Pedestal Stage */}
                <div className="pp-demo-stage space-y-5 p-5">
                  {/* Fintech Telemetry Metric Block */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[12px] font-medium text-[var(--ff-subtle)]">
                        {t.consoleTitle}
                      </div>
                      <div className="pp-tabular-nums mt-1 text-[26px] leading-tight font-bold tracking-[-0.028em] text-[var(--ff-fg)]">
                        {LEDGER_AMOUNTS[ledgerStep]}
                      </div>
                      <div className="pp-tabular-nums mt-1 flex items-center gap-2 font-mono text-[11px] text-[var(--ff-subtle)]">
                        <span>BATCH #PP-8094</span>
                        <span>·</span>
                        <span>USD/NGN {LEDGER_RATES[ledgerStep]}</span>
                      </div>
                    </div>

                    <span className="pp-tabular-nums inline-flex items-center gap-1 rounded-pp-full bg-success-bg px-2.5 py-1 font-mono text-[11px] font-semibold text-success">
                      <span>+14.8%</span>
                    </span>
                  </div>

                  {/* Real @palmpay/ui Buttons Showcase */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="primary"
                      loading={payoutState === "loading"}
                      onClick={handleApprovePayout}
                      leadingIcon={
                        payoutState === "settled" ? (
                          <span
                            ref={successCheckRef}
                            className="t-success-check size-4"
                            data-state="in"
                            aria-hidden="true"
                          >
                            <svg viewBox="0 0 24 24" fill="none" className="size-4">
                              <path
                                d="M5 12.5L10 17.5L19 7.5"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        ) : undefined
                      }
                    >
                      {payoutState === "loading"
                        ? t.payoutBtnLoading
                        : payoutState === "settled"
                          ? t.payoutBtnDone
                          : t.payoutBtnIdle}
                    </Button>

                    <Button variant="secondary" leadingIcon={<Plus />}>
                      {t.batchBtn}
                    </Button>

                    <Button variant="dashed">{t.auditBtn}</Button>

                    <Button
                      variant="filled"
                      size={settings.density === "compact" ? "icon-sm" : "icon-md"}
                      aria-label="Refresh ledger"
                      onClick={() => {
                        setLedgerStep((s) => (s + 1) % LEDGER_AMOUNTS.length);
                        setPayoutState("idle");
                      }}
                    >
                      <RefreshCw />
                    </Button>
                  </div>

                  {/* Secondary Variant Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ff-hairline)] pt-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button size="sm" variant="filled">
                        Filled
                      </Button>
                      <Button size="sm" variant="text">
                        Text
                      </Button>
                      <Button size="sm" variant="link">
                        Audit Log ↗
                      </Button>
                    </div>
                    <Button size="sm" variant="destructive">
                      Freeze
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Interactive 6-Brand Perceptual oklab Accent Matrix */}
            <div className="rounded-[calc(min(var(--ff-radius),14px)+1px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-3)] p-4 shadow-[var(--ff-shadow-card)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[12.5px] font-semibold text-[var(--ff-fg)]">
                    {t.themeEngineTitle}
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[var(--ff-subtle)]">{t.themeEngineSub}</p>
                </div>
                <kbd className="ff-kbd shrink-0">A</kbd>
              </div>

              {/* 6 Business Brand Pills */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-3">
                {THEME_PRESET_ORDER.map((preset) => {
                  const cfg = THEME_PRESETS[preset];
                  const selected = themeState.type === "preset" && themeState.value === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleSelectAccent(preset)}
                      aria-pressed={selected}
                      className={`flex h-8 cursor-pointer items-center gap-2 rounded-[min(var(--ff-radius),8px)] border px-2.5 text-left text-[11.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        selected
                          ? "border-primary/50 bg-primary-bg/75 font-medium text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                          : "border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/70 text-[var(--ff-muted)] hover:border-[var(--ff-hairline-strong)] hover:text-[var(--ff-fg)]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]"
                        style={{ backgroundColor: resolveThemeCss(preset) }}
                      />
                      <span className="truncate">{cfg.label.replace("PalmPay ", "")}</span>
                    </button>
                  );
                })}
              </div>

              {/* Auto-derived oklab perceptual ramp preview */}
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {(
                  [
                    { label: "primary", bg: "var(--pp-primary)", fg: "#fff" },
                    { label: "hover", bg: "var(--pp-primary-hover)", fg: "#fff" },
                    { label: "active", bg: "var(--pp-primary-active)", fg: "#fff" },
                    { label: "14% tint", bg: "var(--pp-primary-bg)", fg: "var(--pp-primary)" },
                  ] as const
                ).map((swatch) => (
                  <div
                    key={swatch.label}
                    className="flex h-7 items-center justify-center rounded-[min(var(--ff-radius),6px)] border border-black/5 px-1.5 font-mono text-[10px] font-medium transition-colors duration-200 dark:border-white/10"
                    style={{ backgroundColor: swatch.bg, color: swatch.fg }}
                  >
                    {swatch.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
