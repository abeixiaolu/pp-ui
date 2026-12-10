import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import {
  Badge,
  Button,
  DEFAULT_THEME_PRESET,
  FluidHoverHighlight,
  IconSwap,
  Input,
  Kbd,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  Tooltip,
  TooltipProvider,
  resolveThemeCss,
  useFluidHover,
  useRegisterFluidHoverItem,
  type ThemePreset,
} from "@palmpay/ui";

function Select({
  options,
  value,
  onValueChange,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  options: Array<{ value: string; label: string; icon?: ReactNode; disabled?: boolean }>;
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  disabled?: boolean;
  className?: string;
  size?: string;
  variant?: string;
  allowClear?: boolean;
  dropdownMatchTriggerWidth?: boolean;
  align?: string;
  "aria-label"?: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      disabled={disabled}
      value={value ?? ""}
      onChange={(e) => onValueChange?.(e.target.value || null)}
      className={`h-8 rounded-md border border-edge-normal bg-surface-primary px-2 text-sm text-main outline-none ${className ?? ""}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} disabled={opt.disabled}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
import { Check, Code2, Copy, Monitor, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings, type AppearanceMode, type ShapePreset } from "@/lib/docs-settings";
import {
  DocsFontSelect,
  DocsFontWeightSelect,
  docsFontLabel,
  getCurrentDocsFontState,
  useDocsFont,
} from "@/lib/docs-font";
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
    title: "自定义主题",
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
    shapeSharp: "0",
    shapeDefault: "6px",
    shapePill: "全圆角",
    font: "全局字体",
    fontWeight: "字重",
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
    title: "Make them yours",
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
    shapeSharp: "0",
    shapeDefault: "6px",
    shapePill: "Pill",
    font: "Font",
    fontWeight: "Weight",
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
const SHAPE_ORDER: ShapePreset[] = ["sharp", "default", "pill"];

function CornerGlyph({ kind }: { kind: ShapePreset }) {
  const r = kind === "sharp" ? 0 : kind === "default" ? 3 : 8;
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

function SettingsSelectRow({
  index,
  registerItem,
  label,
  kbd,
  children,
}: {
  index: number;
  registerItem: (index: number, element: HTMLElement | null) => void;
  label: ReactNode;
  kbd?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useRegisterFluidHoverItem(registerItem, index, ref);
  return (
    <div
      ref={ref}
      className="relative z-10 flex items-center justify-between gap-3 rounded-[min(var(--ff-radius),8px)] px-1.5 py-1"
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-(--ff-subtle)">
        {label}
        {kbd ? (
          <Kbd size="sm" variant="subtle" aria-hidden="true" className="hidden sm:inline-flex">
            {kbd}
          </Kbd>
        ) : null}
      </span>
      <div className="min-w-0 shrink-0">{children}</div>
    </div>
  );
}

export function SettingsPanel({
  locale,
  headerAction,
}: {
  locale: DocLocale;
  headerAction?: ReactNode;
}) {
  const {
    settings,
    setAppearance,
    setShape,
    resetAll,
    isModified,
    modifiedCount,
    searchOpen,
    shortcutsOpen,
    showToast,
  } = useDocsSettings();
  const { font, fonts, custom, setFont } = useDocsFont();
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
  const fontRef = useRef(font);
  const fontsRef = useRef(fonts);
  const customRef = useRef(custom);
  const promptTimerRef = useRef<number | null>(null);
  const configTimerRef = useRef<number | null>(null);
  const selectListRef = useRef<HTMLDivElement>(null);
  const selectHover = useFluidHover(selectListRef);

  useEffect(() => {
    settingsRef.current = settings;
    themeRef.current = themeState;
    fontRef.current = font;
    fontsRef.current = fonts;
    customRef.current = custom;
  }, [settings, themeState, font, fonts, custom]);

  useEffect(() => {
    return () => {
      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      if (configTimerRef.current !== null) window.clearTimeout(configTimerRef.current);
    };
  }, []);

  const switchLangPath = useCallback(
    (targetLang: DocLocale) => {
      if (pathname.startsWith("/zh")) {
        return pathname.replace(/^\/zh/, `/${targetLang}`);
      }
      if (pathname.startsWith("/en")) {
        return pathname.replace(/^\/en/, `/${targetLang}`);
      }
      return `/${targetLang}/docs`;
    },
    [pathname]
  );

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
      } else if (key === "f") {
        e.preventDefault();
        const available = fontsRef.current;
        const next = available[(available.indexOf(fontRef.current) + 1) % available.length];
        fontRef.current = next;
        setFont(next);
        showToast(
          "F",
          isZh
            ? `字体：${docsFontLabel(next, customRef.current)}`
            : `Font: ${docsFontLabel(next, customRef.current)}`
        );
      } else if (key === "l") {
        e.preventDefault();
        const nextLang: DocLocale = locale === "zh" ? "en" : "zh";
        showToast("L", nextLang === "zh" ? "语言：中文" : "Language: English");
        void navigate({ to: switchLangPath(nextLang) as never });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isZh,
    locale,
    navigate,
    switchLangPath,
    searchOpen,
    setAppearance,
    setFont,
    setShape,
    shortcutsOpen,
    showToast,
    commitTheme,
  ]);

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
    const inputEl = channel === "light" ? lightInputRef.current : darkInputRef.current;
    const el = inputEl?.closest<HTMLElement>(".t-input") ?? inputEl;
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
      fontState: getCurrentDocsFontState(),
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
    <TooltipProvider>
      <div className="flex flex-col">
        <div className="flex h-8 items-center justify-between pl-2">
          <div className="flex items-center gap-1.5 select-none">
            <h2
              className="text-site-caption text-(--ff-fg)"
              style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
            >
              {t.title}
            </h2>
            {isModified && (
              <Badge
                tone="primary"
                variant="subtle"
                size="sm"
                className="h-4 min-w-4 px-1 font-mono text-[10px] font-semibold"
                title={isZh ? `${modifiedCount} 项已自定义` : `${modifiedCount} customized`}
              >
                {modifiedCount}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            {isModified && (
              <Tooltip content={t.reset}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={resetAll}
                  aria-label={t.reset}
                >
                  <RotateCcw className="size-3.5!" />
                </Button>
              </Tooltip>
            )}
            {headerAction}
          </div>
        </div>

        <div aria-hidden="true" className="mb-1 ml-2 mr-3 h-px shrink-0 bg-(--ff-hairline)" />

        <div className="flex flex-col gap-3 px-2 pt-1 select-none">
          <div
            ref={selectListRef}
            className="relative flex flex-col gap-0.5"
            {...selectHover.handlers}
          >
            <FluidHoverHighlight
              activeIndex={selectHover.activeIndex}
              itemRects={selectHover.itemRects}
              isMeasured={selectHover.isMeasured}
              session={selectHover.session}
              className="z-0 rounded-[min(var(--ff-radius),8px)] bg-(--ff-hover)"
            />

            <SettingsSelectRow
              index={0}
              registerItem={selectHover.registerItem}
              label={t.theme}
              kbd="T"
            >
              <Select
                size="sm"
                variant="borderless"
                dropdownMatchTriggerWidth={false}
                align="end"
                allowClear={false}
                aria-label={t.theme}
                className="min-w-0 justify-end"
                value={settings.appearance}
                options={[
                  { value: "system", label: t.system, icon: <Monitor className="size-3.5" /> },
                  { value: "light", label: t.light, icon: <Sun className="size-3.5" /> },
                  { value: "dark", label: t.dark, icon: <Moon className="size-3.5" /> },
                ]}
                onValueChange={(value) => {
                  if (typeof value === "string") setAppearance(value as AppearanceMode);
                }}
              />
            </SettingsSelectRow>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-(--ff-subtle)">
                  <span>{t.accent}</span>
                  <span className="text-[11px] font-normal text-(--ff-fg)">
                    · {activeAccentLabel.replace("PalmPay ", "")}
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-expanded={customExpanded}
                    onClick={() => setCustomExpanded((v) => !v)}
                    className={`inline-flex h-[19px] cursor-pointer items-center gap-1 rounded-sm border px-1.5 font-mono text-[9.5px] transition-colors ${
                      customExpanded || themeState.type === "custom"
                        ? "border-primary/45 bg-primary/12 text-primary"
                        : "border-(--ff-hairline) bg-(--ff-surface-1) text-(--ff-subtle) hover:text-(--ff-fg)"
                    }`}
                  >
                    <Palette className="size-2.5" />
                    <span>{t.customToggle}</span>
                  </button>
                  <Kbd
                    size="sm"
                    variant="subtle"
                    aria-hidden="true"
                    className="hidden sm:inline-flex"
                  >
                    A
                  </Kbd>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[min(var(--ff-radius),8px)] bg-(--ff-surface-1) px-2.5 py-2">
                {THEME_PRESET_ORDER.map((preset) => {
                  const cfg = THEME_PRESETS[preset];
                  const selected = themeState.type === "preset" && themeState.value === preset;
                  return (
                    <Tooltip key={preset} content={cfg.label}>
                      <button
                        type="button"
                        aria-label={cfg.label}
                        aria-pressed={selected}
                        onClick={() => handleSelectPreset(preset)}
                        className={`flex size-6 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          selected
                            ? "scale-105 ring-2 ring-(--ff-fg) ring-offset-2 ring-offset-(--ff-surface-1)"
                            : "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)]"
                        }`}
                        style={{ backgroundColor: resolveThemeCss(preset) }}
                      >
                        {selected && <Check className="size-3 stroke-[2.6] text-white" />}
                      </button>
                    </Tooltip>
                  );
                })}
              </div>

              {customDrawerPresence.mounted && (
                <div className="ff-collapse" data-open={customExpanded ? "true" : "false"}>
                  <div>
                    <div className="mt-1 rounded-[min(var(--ff-radius),8px)] border border-(--ff-hairline) bg-(--ff-surface-1)/75 p-2">
                      <label className="mb-2 flex cursor-pointer items-center justify-between gap-2 text-[11px] text-(--ff-muted)">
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

                      <div
                        className={`t-input-wrap space-y-1.5 ${hexErrorChannel ? "is-error" : ""}`}
                      >
                        <div className="flex items-center gap-1.5">
                          {dualMode && <Sun className="size-3.5 shrink-0 text-(--ff-subtle)" />}
                          <input
                            type="color"
                            aria-label="Light accent color"
                            value={pickerLight}
                            onChange={(e) => handleCustomColorChange("light", e.target.value)}
                            className="size-6 shrink-0 cursor-pointer rounded-sm border border-(--ff-hairline) bg-transparent p-0.5"
                          />
                          <Input
                            ref={lightInputRef}
                            type="text"
                            size="sm"
                            variant="filled"
                            allowClear={false}
                            aria-label="Light accent hex"
                            aria-invalid={hexErrorChannel === "light" || undefined}
                            value={lightInput}
                            onChange={(e) => handleCustomColorChange("light", e.target.value)}
                            onBlur={() => handleHexBlurOrEnter("light")}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleHexBlurOrEnter("light");
                            }}
                            placeholder="#6A35FF"
                            className={`t-input pp-tabular-nums h-6 flex-1 font-mono text-[11px] ${
                              hexErrorChannel === "light" ? "is-error" : ""
                            }`}
                          />
                        </div>

                        {dualMode && (
                          <div className="flex items-center gap-1.5">
                            <Moon className="size-3.5 shrink-0 text-(--ff-subtle)" />
                            <input
                              type="color"
                              aria-label="Dark accent color"
                              value={pickerDark}
                              onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                              className="size-6 shrink-0 cursor-pointer rounded-sm border border-(--ff-hairline) bg-transparent p-0.5"
                            />
                            <Input
                              ref={darkInputRef}
                              type="text"
                              size="sm"
                              variant="filled"
                              allowClear={false}
                              aria-label="Dark accent hex"
                              aria-invalid={hexErrorChannel === "dark" || undefined}
                              value={darkInput}
                              onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                              onBlur={() => handleHexBlurOrEnter("dark")}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleHexBlurOrEnter("dark");
                              }}
                              placeholder="#8B5CF6"
                              className={`t-input pp-tabular-nums h-6 flex-1 font-mono text-[11px] ${
                                hexErrorChannel === "dark" ? "is-error" : ""
                              }`}
                            />
                          </div>
                        )}

                        <p
                          role="alert"
                          className="t-error-msg text-[10.5px] leading-3.5 text-error"
                        >
                          {t.hexError}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <SettingsSelectRow
              index={1}
              registerItem={selectHover.registerItem}
              label={t.shape}
              kbd="R"
            >
              <Select
                size="sm"
                variant="borderless"
                dropdownMatchTriggerWidth={false}
                align="end"
                allowClear={false}
                aria-label={t.shape}
                className="min-w-0 justify-end"
                value={settings.shape}
                options={[
                  { value: "sharp", label: t.shapeSharp, icon: <CornerGlyph kind="sharp" /> },
                  { value: "default", label: t.shapeDefault, icon: <CornerGlyph kind="default" /> },
                  { value: "pill", label: t.shapePill, icon: <CornerGlyph kind="pill" /> },
                ]}
                onValueChange={(value) => {
                  if (typeof value === "string") setShape(value as ShapePreset);
                }}
              />
            </SettingsSelectRow>

            <SettingsSelectRow
              index={2}
              registerItem={selectHover.registerItem}
              label={t.font}
              kbd="F"
            >
              <DocsFontSelect className="min-w-0 justify-end" aria-label={t.font} />
            </SettingsSelectRow>

            {font === "custom" && custom ? (
              <SettingsSelectRow
                index={3}
                registerItem={selectHover.registerItem}
                label={t.fontWeight}
              >
                <DocsFontWeightSelect className="min-w-0 justify-end" aria-label={t.fontWeight} />
              </SettingsSelectRow>
            ) : null}

            <SettingsSelectRow
              index={font === "custom" && custom ? 4 : 3}
              registerItem={selectHover.registerItem}
              label={t.language}
              kbd="L"
            >
              <Select
                size="sm"
                variant="borderless"
                dropdownMatchTriggerWidth={false}
                align="end"
                allowClear={false}
                aria-label={t.language}
                className="min-w-0 justify-end"
                value={locale}
                options={[
                  { value: "zh", label: "中文" },
                  { value: "en", label: "EN" },
                ]}
                onValueChange={(value) => {
                  if (typeof value !== "string") return;
                  const nextLang = value as DocLocale;
                  if (nextLang !== locale) {
                    void navigate({ to: switchLangPath(nextLang) as never });
                  }
                }}
              />
            </SettingsSelectRow>
          </div>
        </div>

        <div className="mt-3.5 flex flex-col gap-1.5 border-t border-(--ff-hairline) pt-3">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => void handleCopyPrompt()}
            data-copied={promptCopied ? "true" : undefined}
            className="h-8 w-full justify-between px-2.5 text-[11.5px]"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
              <IconSwap
                swapped={promptCopied}
                from={<Copy className="size-3.5! shrink-0" />}
                to={<Check className="size-3.5! shrink-0" />}
                className="shrink-0"
              />
              <span className="truncate">{t.copyPrompt}</span>
            </span>
            {isModified && (
              <Badge
                tone="primary"
                variant="subtle"
                size="sm"
                className="h-4.5 rounded-sm bg-white/20 px-1.5 text-[9.5px] leading-none text-white"
              >
                {t.promptCustomized}
              </Badge>
            )}
          </Button>

          <div className="ff-collapse" data-open={isModified ? "true" : "false"}>
            <div>
              <Button
                type="button"
                variant="filled"
                size="sm"
                onClick={() => void handleCopyConfig()}
                className="mt-0.5 h-7.5 w-full justify-center gap-1.5 px-2.5 text-[11.5px]"
              >
                <IconSwap
                  swapped={configCopied}
                  from={<Code2 className="size-3.5! text-(--ff-subtle)" />}
                  to={<Check className="size-3.5! text-primary" />}
                  className="shrink-0"
                />
                <span className={configCopied ? "text-primary" : undefined}>{t.copyConfig}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
