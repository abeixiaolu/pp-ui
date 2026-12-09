import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import {
  DEFAULT_THEME_PRESET,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  resolveThemeCss,
  type ComponentDensity,
  type ThemePreset,
} from "@palmpay/ui";
import {
  Check,
  Code2,
  Copy,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import {
  useDocsSettings,
  type AppearanceMode,
  type ShapePreset,
  type SurfaceStyle,
} from "@/lib/docs-settings";
import type { DocLocale } from "@/lib/docs-source";
import {
  buildConfigProviderSnippet,
  buildInstallPrompt,
  extractComponentNameFromPath,
} from "@/lib/install-prompt";
import { expandHex, HEX_COLOR_RE, useDocTheme, type StoredTheme } from "@/lib/theme-store";
import { useAnimatedPresence } from "@/lib/use-animated-presence";

const COPY = {
  zh: {
    title: "实时主题工作台",
    reset: "重置默认",
    theme: "明暗",
    system: "系统",
    light: "浅色",
    dark: "深色",
    language: "语言",
    accent: "品牌色",
    customAccent: "自定义",
    customToggle: "HEX",
    dualMode: "分别设置 Light / Dark",
    hexError: "请输入有效十六进制色值，如 #6A35FF",
    shape: "圆角",
    shapeSharp: "直角",
    shapeDefault: "标准",
    shapeRounded: "圆润",
    shapePill: "胶囊",
    density: "密度",
    densityDefault: "标准",
    densityCompact: "紧凑",
    style: "材质",
    styleFluid: "悬浮",
    styleFlat: "平面",
    styleBordered: "描边",
    copyPrompt: "复制 AI 安装提示词",
    copiedPrompt: "已复制安装提示词",
    promptCustomized: "已含配置",
    copyConfig: "复制 ConfigProvider 代码",
    copiedConfig: "已复制配置代码",
    copyFailed: "复制失败，请手动复制",
    accentReset: "已重置主题色为默认",
    accentRestored: "已恢复之前的主题色",
    undo: "撤销",
  },
  en: {
    title: "Theme Studio",
    reset: "Reset defaults",
    theme: "Mode",
    system: "Auto",
    light: "Light",
    dark: "Dark",
    language: "Locale",
    accent: "Accent",
    customAccent: "Custom",
    customToggle: "HEX",
    dualMode: "Separate Light / Dark",
    hexError: "Use a valid hex color like #6A35FF",
    shape: "Radius",
    shapeSharp: "Sharp",
    shapeDefault: "Default",
    shapeRounded: "Round",
    shapePill: "Pill",
    density: "Size",
    densityDefault: "Default",
    densityCompact: "Compact",
    style: "Surface",
    styleFluid: "Fluid",
    styleFlat: "Flat",
    styleBordered: "Border",
    copyPrompt: "Copy install prompt",
    copiedPrompt: "Copied prompt",
    promptCustomized: "Tuned",
    copyConfig: "Copy ConfigProvider JSX",
    copiedConfig: "Copied snippet",
    copyFailed: "Copy failed — please copy manually",
    accentReset: "Accent reset to default",
    accentRestored: "Restored previous accent",
    undo: "Undo",
  },
} as const;

const APPEARANCE_ORDER: AppearanceMode[] = ["system", "light", "dark"];
const SHAPE_ORDER: ShapePreset[] = ["sharp", "default", "rounded", "pill"];
const STYLE_ORDER: SurfaceStyle[] = ["fluid", "flat", "bordered"];

function KeyCap({ children }: { children: string }) {
  return (
    <kbd aria-hidden="true" className="ff-kbd hidden sm:inline-flex">
      {children}
    </kbd>
  );
}

function CornerGlyph({ kind }: { kind: ShapePreset }) {
  const r = kind === "sharp" ? 0 : kind === "default" ? 3 : kind === "rounded" ? 5.5 : 8;
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="size-3 shrink-0">
      <path
        d={r === 0 ? "M3 11V3H11" : `M3 11V${3 + r}A${r} ${r} 0 0 1 ${3 + r} 3H11`}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SettingsPanel({
  locale,
  headerAction,
}: {
  locale: DocLocale;
  headerAction?: React.ReactNode;
}) {
  const {
    settings,
    setAppearance,
    setShape,
    setDensity,
    setSurfaceStyle,
    resetAll,
    isModified,
    modifiedCount,
    searchOpen,
    shortcutsOpen,
    showToast,
  } = useDocsSettings();
  const { themeState, commitTheme } = useDocTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const t = COPY[locale];
  const isZh = locale === "zh";

  const [promptCopied, setPromptCopied] = useState(false);
  const [configCopied, setConfigCopied] = useState(false);
  const [customExpanded, setCustomExpanded] = useState(false);
  const customDrawerPresence = useAnimatedPresence(customExpanded, 220);
  const [dualMode, setDualMode] = useState(themeState.type === "custom" ? themeState.dual : false);
  const [lightInput, setLightInput] = useState(
    themeState.type === "custom" ? themeState.light : THEME_PRESETS[themeState.value].light
  );
  const [darkInput, setDarkInput] = useState(
    themeState.type === "custom" ? themeState.dark : THEME_PRESETS[themeState.value].dark
  );
  const [hexErrorChannel, setHexErrorChannel] = useState<"light" | "dark" | null>(null);

  const lightInputRef = useRef<HTMLInputElement>(null);
  const darkInputRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef(settings);
  const themeRef = useRef(themeState);
  const promptTimerRef = useRef<number | null>(null);
  const configTimerRef = useRef<number | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
    themeRef.current = themeState;
  }, [settings, themeState]);

  useEffect(() => {
    return () => {
      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      if (configTimerRef.current !== null) window.clearTimeout(configTimerRef.current);
    };
  }, []);

  const switchLangPath = (targetLang: DocLocale) => {
    if (pathname.startsWith("/zh")) {
      return pathname.replace(/^\/zh/, `/${targetLang}`);
    }
    if (pathname.startsWith("/en")) {
      return pathname.replace(/^\/en/, `/${targetLang}`);
    }
    return `/${targetLang}/docs`;
  };

  // Single-key shortcuts: T (Theme), A (Accent), R (Radius), S (Size), V (Surface), L (Locale)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (searchOpen || shortcutsOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "t") {
        e.preventDefault();
        const nextIdx =
          (APPEARANCE_ORDER.indexOf(settingsRef.current.appearance) + 1) % APPEARANCE_ORDER.length;
        setAppearance(APPEARANCE_ORDER[nextIdx], true);
      } else if (key === "a") {
        e.preventDefault();
        const currentPreset =
          themeRef.current.type === "preset" ? themeRef.current.value : DEFAULT_THEME_PRESET;
        const nextIdx = (THEME_PRESET_ORDER.indexOf(currentPreset) + 1) % THEME_PRESET_ORDER.length;
        const nextPreset = THEME_PRESET_ORDER[nextIdx];
        commitTheme({ type: "preset", value: nextPreset });
        showToast(
          "A",
          isZh
            ? `主题色：${THEME_PRESETS[nextPreset].label}`
            : `Accent: ${THEME_PRESETS[nextPreset].label}`
        );
      } else if (key === "r") {
        e.preventDefault();
        const nextIdx = (SHAPE_ORDER.indexOf(settingsRef.current.shape) + 1) % SHAPE_ORDER.length;
        setShape(SHAPE_ORDER[nextIdx], true);
      } else if (key === "s") {
        e.preventDefault();
        setDensity(settingsRef.current.density === "default" ? "compact" : "default", true);
      } else if (key === "v") {
        e.preventDefault();
        const nextIdx =
          (STYLE_ORDER.indexOf(settingsRef.current.surfaceStyle) + 1) % STYLE_ORDER.length;
        setSurfaceStyle(STYLE_ORDER[nextIdx], true);
      } else if (key === "l") {
        e.preventDefault();
        const nextLang: DocLocale = locale === "zh" ? "en" : "zh";
        showToast("L", nextLang === "zh" ? "语言：中文" : "Language: English");
        void navigate({ to: switchLangPath(nextLang) as never });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleSelectPreset = (preset: ThemePreset, withUndoFrom?: StoredTheme) => {
    setHexErrorChannel(null);
    commitTheme({ type: "preset", value: preset });
    const cfg = THEME_PRESETS[preset];
    setLightInput(cfg.light);
    setDarkInput(cfg.dark);
    setDualMode(cfg.light !== cfg.dark);

    if (withUndoFrom) {
      showToast({
        label: t.accentReset,
        action: {
          label: t.undo,
          onClick: () => {
            commitTheme(withUndoFrom);
            showToast({ label: t.accentRestored, tone: "success", durationMs: 1800 });
          },
        },
      });
    }
  };

  const triggerShake = (channel: "light" | "dark") => {
    setHexErrorChannel(channel);
    const el = channel === "light" ? lightInputRef.current : darkInputRef.current;
    if (!el) return;
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
    window.setTimeout(() => el.classList.remove("is-shaking"), 300);
  };

  const handleCustomColorChange = (channel: "light" | "dark", rawValue: string) => {
    const cleaned = rawValue.trim();
    const normalized = cleaned.startsWith("#") ? cleaned : cleaned ? `#${cleaned}` : "#";
    const nextLight = channel === "light" ? normalized : lightInput;
    const nextDark = channel === "dark" ? normalized : dualMode ? darkInput : normalized;

    if (channel === "light") {
      setLightInput(normalized);
      if (!dualMode) setDarkInput(normalized);
    } else {
      setDarkInput(normalized);
    }

    if (HEX_COLOR_RE.test(normalized)) {
      if (hexErrorChannel === channel) setHexErrorChannel(null);
    }

    if (HEX_COLOR_RE.test(nextLight) && HEX_COLOR_RE.test(nextDark)) {
      setHexErrorChannel(null);
      commitTheme({
        type: "custom",
        light: expandHex(nextLight),
        dark: expandHex(nextDark),
        dual: dualMode,
      });
    }
  };

  const handleHexBlurOrEnter = (channel: "light" | "dark") => {
    const val = channel === "light" ? lightInput : darkInput;
    if (!HEX_COLOR_RE.test(val)) {
      triggerShake(channel);
    } else {
      setHexErrorChannel(null);
    }
  };

  const handleCopyPrompt = async () => {
    const promptText = buildInstallPrompt({
      settings,
      themeState,
      componentName: extractComponentNameFromPath(pathname),
    });
    const ok = await copyToClipboard(promptText);
    if (!ok) {
      showToast({ label: t.copyFailed, tone: "error" });
      return;
    }
    setPromptCopied(true);
    if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
    promptTimerRef.current = window.setTimeout(() => setPromptCopied(false), 1800);
  };

  const handleCopyConfig = async () => {
    const snippet = buildConfigProviderSnippet(settings, themeState);
    const ok = await copyToClipboard(snippet);
    if (!ok) {
      showToast({ label: t.copyFailed, tone: "error" });
      return;
    }
    setConfigCopied(true);
    if (configTimerRef.current !== null) window.clearTimeout(configTimerRef.current);
    configTimerRef.current = window.setTimeout(() => setConfigCopied(false), 1800);
  };

  const activeAccentLabel =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].label : t.customAccent;

  const pickerLight = HEX_COLOR_RE.test(lightInput) ? expandHex(lightInput) : "#6A35FF";
  const pickerDark = HEX_COLOR_RE.test(darkInput) ? expandHex(darkInput) : pickerLight;

  return (
    <div className="flex flex-col rounded-[calc(min(var(--ff-radius),12px)+2px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/90 p-3 shadow-[var(--ff-shadow-card)] backdrop-blur-md">
      {/* Studio Card Header */}
      <div className="flex h-7 items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5 select-none">
          <SlidersHorizontal className="size-3.5 text-primary" />
          <h2
            className="text-[12px] leading-[18px] text-[var(--ff-fg)]"
            style={{ fontVariationSettings: "'wght' 600, 'opsz' 14" }}
          >
            {t.title}
          </h2>
          {isModified && (
            <span
              className="pp-tabular-nums inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary/14 px-1 font-mono text-[10px] font-semibold text-primary"
              title={isZh ? `${modifiedCount} 项已自定义` : `${modifiedCount} customized`}
            >
              {modifiedCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          {isModified && (
            <button
              type="button"
              onClick={resetAll}
              title={t.reset}
              aria-label={t.reset}
              className="ff-btn ff-btn-ghost size-6 p-0"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <RotateCcw className="size-3.5" />
            </button>
          )}
          {headerAction}
        </div>
      </div>

      <div aria-hidden="true" className="my-2 h-px w-full bg-[var(--ff-hairline)]" />

      <div className="flex flex-col gap-3 select-none">
        {/* 1. Appearance Mode (3-way Segmented Pill) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11.5px] font-medium text-[var(--ff-subtle)]">{t.theme}</span>
            <KeyCap>T</KeyCap>
          </div>
          <div className="grid grid-cols-3 gap-0.5 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
            {(
              [
                { value: "system", label: t.system, Icon: Monitor },
                { value: "light", label: t.light, Icon: Sun },
                { value: "dark", label: t.dark, Icon: Moon },
              ] as const
            ).map(({ value, label, Icon }) => {
              const active = settings.appearance === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAppearance(value)}
                  className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-[min(var(--ff-radius),6px)] px-1.5 text-[11.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary ${
                    active
                      ? "bg-[var(--ff-surface-2)] font-medium text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                      : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                  }`}
                >
                  <Icon className="size-3 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Brand Accent (Direct 6-Jewel Swatch Strip + Custom Hex Drawer) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ff-subtle)]">
              <span>{t.accent}</span>
              <span className="text-[11px] font-normal text-[var(--ff-fg)]">
                · {activeAccentLabel.replace("PalmPay ", "")}
              </span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-expanded={customExpanded}
                onClick={() => setCustomExpanded((v) => !v)}
                className={`inline-flex h-[19px] cursor-pointer items-center gap-1 rounded-[4px] border px-1.5 font-mono text-[9.5px] transition-colors ${
                  customExpanded || themeState.type === "custom"
                    ? "border-primary/45 bg-primary/12 text-primary"
                    : "border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] text-[var(--ff-subtle)] hover:text-[var(--ff-fg)]"
                }`}
              >
                <Palette className="size-2.5" />
                <span>{t.customToggle}</span>
              </button>
              <KeyCap>A</KeyCap>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] px-2.5 py-2">
            {THEME_PRESET_ORDER.map((preset) => {
              const cfg = THEME_PRESETS[preset];
              const selected = themeState.type === "preset" && themeState.value === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  title={cfg.label}
                  aria-label={cfg.label}
                  aria-pressed={selected}
                  onClick={() => handleSelectPreset(preset)}
                  className={`flex size-6 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selected
                      ? "scale-105 ring-2 ring-[var(--ff-fg)] ring-offset-2 ring-offset-[var(--ff-surface-1)]"
                      : "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)]"
                  }`}
                  style={{ backgroundColor: resolveThemeCss(preset) }}
                >
                  {selected && <Check className="size-3 stroke-[2.6] text-white" />}
                </button>
              );
            })}
          </div>

          {/* Progressive Custom Hex Drawer */}
          {customDrawerPresence.mounted && (
            <div className="ff-collapse" data-open={customExpanded ? "true" : "false"}>
              <div>
                <div className="mt-1 rounded-[min(var(--ff-radius),8px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/75 p-2">
                <label className="mb-2 flex cursor-pointer items-center justify-between gap-2 text-[11px] text-[var(--ff-muted)]">
                  <span>{t.dualMode}</span>
                  <input
                    type="checkbox"
                    checked={dualMode}
                    onChange={() => {
                      const nextDual = !dualMode;
                      setDualMode(nextDual);
                      const validLight = HEX_COLOR_RE.test(lightInput)
                        ? expandHex(lightInput)
                        : "#6A35FF";
                      const validDark = nextDual
                        ? HEX_COLOR_RE.test(darkInput)
                          ? expandHex(darkInput)
                          : validLight
                        : validLight;
                      if (!nextDual) setDarkInput(validLight);
                      commitTheme({
                        type: "custom",
                        light: validLight,
                        dark: validDark,
                        dual: nextDual,
                      });
                    }}
                    className="size-3.5 cursor-pointer accent-primary"
                  />
                </label>

                <div className={`t-input-wrap space-y-1.5 ${hexErrorChannel ? "is-error" : ""}`}>
                  <div className="flex items-center gap-1.5">
                    {dualMode && <Sun className="size-3.5 shrink-0 text-[var(--ff-subtle)]" />}
                    <input
                      type="color"
                      aria-label="Light accent color"
                      value={pickerLight}
                      onChange={(e) => handleCustomColorChange("light", e.target.value)}
                      className="size-6 shrink-0 cursor-pointer rounded-[4px] border border-[var(--ff-hairline)] bg-transparent p-0.5"
                    />
                    <input
                      ref={lightInputRef}
                      type="text"
                      aria-label="Light accent hex"
                      aria-invalid={hexErrorChannel === "light" || undefined}
                      value={lightInput}
                      onChange={(e) => handleCustomColorChange("light", e.target.value)}
                      onBlur={() => handleHexBlurOrEnter("light")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleHexBlurOrEnter("light");
                      }}
                      placeholder="#6A35FF"
                      className={`t-input pp-tabular-nums h-6 min-w-0 flex-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] px-2 font-mono text-[11px] text-[var(--ff-fg)] outline-none focus:border-primary ${
                        hexErrorChannel === "light" ? "is-error" : ""
                      }`}
                    />
                  </div>

                  {dualMode && (
                    <div className="flex items-center gap-1.5">
                      <Moon className="size-3.5 shrink-0 text-[var(--ff-subtle)]" />
                      <input
                        type="color"
                        aria-label="Dark accent color"
                        value={pickerDark}
                        onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                        className="size-6 shrink-0 cursor-pointer rounded-[4px] border border-[var(--ff-hairline)] bg-transparent p-0.5"
                      />
                      <input
                        ref={darkInputRef}
                        type="text"
                        aria-label="Dark accent hex"
                        aria-invalid={hexErrorChannel === "dark" || undefined}
                        value={darkInput}
                        onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                        onBlur={() => handleHexBlurOrEnter("dark")}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleHexBlurOrEnter("dark");
                        }}
                        placeholder="#8B5CF6"
                        className={`t-input pp-tabular-nums h-6 min-w-0 flex-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] px-2 font-mono text-[11px] text-[var(--ff-fg)] outline-none focus:border-primary ${
                          hexErrorChannel === "dark" ? "is-error" : ""
                        }`}
                      />
                    </div>
                  )}

                  <p role="alert" className="t-error-msg text-[10.5px] leading-[14px] text-error">
                    {t.hexError}
                  </p>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* 3. Radius / Shape (4-way Visual Segmented Control) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11.5px] font-medium text-[var(--ff-subtle)]">{t.shape}</span>
            <KeyCap>R</KeyCap>
          </div>
          <div className="grid grid-cols-4 gap-0.5 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
            {(
              [
                { value: "sharp", label: t.shapeSharp },
                { value: "default", label: t.shapeDefault },
                { value: "rounded", label: t.shapeRounded },
                { value: "pill", label: t.shapePill },
              ] as const
            ).map(({ value, label }) => {
              const active = settings.shape === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setShape(value)}
                  className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-[min(var(--ff-radius),6px)] px-1 text-[11px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary ${
                    active
                      ? "bg-[var(--ff-surface-2)] font-medium text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                      : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                  }`}
                >
                  <CornerGlyph kind={value} />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Density & Language (Compact 2-Column Split Row) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11.5px] font-medium text-[var(--ff-subtle)]">{t.density}</span>
              <KeyCap>S</KeyCap>
            </div>
            <div className="grid grid-cols-2 gap-0.5 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
              {(
                [
                  { value: "default" as ComponentDensity, label: t.densityDefault },
                  { value: "compact" as ComponentDensity, label: t.densityCompact },
                ] as const
              ).map(({ value, label }) => {
                const active = settings.density === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDensity(value)}
                    className={`inline-flex h-6.5 cursor-pointer items-center justify-center rounded-[min(var(--ff-radius),6px)] px-1 text-[11px] transition-all duration-150 ${
                      active
                        ? "bg-[var(--ff-surface-2)] font-medium text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                        : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11.5px] font-medium text-[var(--ff-subtle)]">
                {t.language}
              </span>
              <KeyCap>L</KeyCap>
            </div>
            <div className="grid grid-cols-2 gap-0.5 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
              {(
                [
                  { value: "zh" as DocLocale, label: "中文" },
                  { value: "en" as DocLocale, label: "EN" },
                ] as const
              ).map(({ value, label }) => {
                const active = locale === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (value !== locale) {
                        void navigate({ to: switchLangPath(value) as never });
                      }
                    }}
                    className={`inline-flex h-6.5 cursor-pointer items-center justify-center rounded-[min(var(--ff-radius),6px)] px-1 text-[11px] transition-all duration-150 ${
                      active
                        ? "bg-[var(--ff-surface-2)] font-medium text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                        : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. Surface Material (3-way Segmented Pill) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11.5px] font-medium text-[var(--ff-subtle)]">{t.style}</span>
            <KeyCap>V</KeyCap>
          </div>
          <div className="grid grid-cols-3 gap-0.5 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
            {(
              [
                { value: "fluid" as SurfaceStyle, label: t.styleFluid },
                { value: "flat" as SurfaceStyle, label: t.styleFlat },
                { value: "bordered" as SurfaceStyle, label: t.styleBordered },
              ] as const
            ).map(({ value, label }) => {
              const active = settings.surfaceStyle === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSurfaceStyle(value)}
                  className={`inline-flex h-6.5 cursor-pointer items-center justify-center rounded-[min(var(--ff-radius),6px)] px-1 text-[11px] transition-all duration-150 ${
                    active
                      ? "bg-[var(--ff-surface-2)] font-medium text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                      : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Intent-Driven Context-Aware Export CTAs */}
      <div className="mt-3.5 flex flex-col gap-1.5 border-t border-[var(--ff-hairline)] pt-3">
        <button
          type="button"
          onClick={() => void handleCopyPrompt()}
          data-copied={promptCopied ? "true" : undefined}
          className="ff-btn ff-btn-primary h-8 w-full justify-between px-2.5 text-[11.5px]"
        >
          <span aria-hidden="true" className="ff-btn-bg" />
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
            <span className="t-icon-swap" data-state={promptCopied ? "b" : "a"}>
              <span className="t-icon" data-icon="a">
                <Copy className="size-3.5 shrink-0" />
              </span>
              <span className="t-icon" data-icon="b">
                <Check className="size-3.5 shrink-0" />
              </span>
            </span>
            <span className="truncate">{promptCopied ? t.copiedPrompt : t.copyPrompt}</span>
          </span>
          {isModified && !promptCopied && (
            <span className="shrink-0 rounded-[4px] bg-white/20 px-1.5 py-0.5 text-[9.5px] leading-none text-white">
              {t.promptCustomized}
            </span>
          )}
        </button>

        {/* Progressive disclosure: 1-click ConfigProvider JSX export */}
        <div className="ff-collapse" data-open={isModified ? "true" : "false"}>
          <div>
            <button
              type="button"
              onClick={() => void handleCopyConfig()}
              className="ff-btn ff-btn-tint mt-0.5 h-7.5 w-full justify-center px-2.5 text-[11.5px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              {configCopied ? (
                <>
                  <Check className="size-3.5 text-primary" />
                  <span className="text-primary">{t.copiedConfig}</span>
                </>
              ) : (
                <>
                  <Code2 className="size-3.5 text-[var(--ff-subtle)]" />
                  <span>{t.copyConfig}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
