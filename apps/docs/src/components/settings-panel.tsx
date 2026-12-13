import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import {
  Badge,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DEFAULT_THEME_PRESET,
  Input,
  Kbd,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  resolveThemeCss,
  type ThemePreset,
} from "@palmpay/ui";
import {
  CheckIcon,
  CodeChevronsIcon,
  CopyIcon,
  MonitorIcon,
  MoonIcon,
  PaletteIcon,
  RotateCcwIcon,
  SunIcon,
} from "@palmpay/icons";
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
import {
  ControlRow,
  RAIL_SELECT_TRIGGER_CLASS,
  RailFluidScope,
  RailHeader,
  RailHairline,
  ValueFlip,
  useKeyCapPulse,
} from "@/components/property-rail";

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
    shapeSharp: "直角",
    shapeDefault: "圆角",
    shapePill: "胶囊",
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
    shapeSharp: "Sharp",
    shapeDefault: "Rounded",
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

/** 圆角示意：直角 / 圆角折线 / 胶囊圆形，对齐参考面板视觉 */
function CornerGlyph({ kind }: { kind: ShapePreset }) {
  if (kind === "pill") {
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
        <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  if (kind === "default") {
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
        <path
          d="M3 11V6.5A3.5 3.5 0 0 1 6.5 3H11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
      <path
        d="M3 11V3H11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SettingsPanel({
  locale,
  headerAction,
  hideHeader = false,
}: {
  locale: DocLocale;
  headerAction?: ReactNode;
  /** 移动端抽屉已有标题时隐藏面板内标题，避免重复 */
  hideHeader?: boolean;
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
  const [popupOpenCount, setPopupOpenCount] = useState(0);
  const themeKeyPulse = useKeyCapPulse();
  const shapeKeyPulse = useKeyCapPulse();
  const fontKeyPulse = useKeyCapPulse();
  const langKeyPulse = useKeyCapPulse();
  const accentKeyPulse = useKeyCapPulse();

  const onPopupOpenChange = useCallback((open: boolean) => {
    setPopupOpenCount((n) => Math.max(0, n + (open ? 1 : -1)));
  }, []);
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
        themeKeyPulse.pulse();
        const nextIdx =
          (APPEARANCE_ORDER.indexOf(settingsRef.current.appearance) + 1) % APPEARANCE_ORDER.length;
        setAppearance(APPEARANCE_ORDER[nextIdx], true);
      } else if (key === "a") {
        e.preventDefault();
        accentKeyPulse.pulse();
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
        shapeKeyPulse.pulse();
        const nextIdx = (SHAPE_ORDER.indexOf(settingsRef.current.shape) + 1) % SHAPE_ORDER.length;
        setShape(SHAPE_ORDER[nextIdx], true);
      } else if (key === "f") {
        e.preventDefault();
        fontKeyPulse.pulse();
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
        langKeyPulse.pulse();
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
  const accentValue = themeState.type === "preset" ? [themeState.value] : [];

  const appearanceItems = [
    { value: "system" as const, label: t.system },
    { value: "light" as const, label: t.light },
    { value: "dark" as const, label: t.dark },
  ];
  const shapeItems = [
    { value: "sharp" as const, label: t.shapeSharp },
    { value: "default" as const, label: t.shapeDefault },
    { value: "pill" as const, label: t.shapePill },
  ];
  const languageItems = [
    { value: "zh" as const, label: "中文" },
    { value: "en" as const, label: "EN" },
  ];

  const resetButton = isModified ? (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetAll}
            aria-label={t.reset}
          />
        }
      >
        <RotateCcwIcon className="size-3.5!" />
      </TooltipTrigger>
      <TooltipContent>{t.reset}</TooltipContent>
    </Tooltip>
  ) : null;

  const modifiedBadge = isModified ? (
    <Badge
      variant="secondary"
      className="h-4 min-w-4 px-1 font-mono text-[10px] font-semibold"
      title={isZh ? `${modifiedCount} 项已自定义` : `${modifiedCount} customized`}
    >
      {modifiedCount}
    </Badge>
  ) : null;

  return (
    <TooltipProvider>
      <div className="flex flex-col">
        {hideHeader ? (
          isModified ? (
            <div className="mb-1 flex h-8 items-center justify-end gap-0.5 px-2">
              {modifiedBadge}
              {resetButton}
            </div>
          ) : null
        ) : (
          <>
            <RailHeader
              title={
                <span className="inline-flex items-center gap-1.5">
                  {t.title}
                  {modifiedBadge}
                </span>
              }
              action={
                <div className="flex items-center gap-0.5">
                  {resetButton}
                  {headerAction}
                </div>
              }
            />
            <RailHairline className="mb-1" />
          </>
        )}

        <RailFluidScope popupOpen={popupOpenCount > 0} className="select-none">
          <ControlRow label={t.theme}>
            <Select
              items={appearanceItems}
              value={settings.appearance}
              onOpenChange={onPopupOpenChange}
              onValueChange={(value) => {
                if (value) setAppearance(value as AppearanceMode);
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={t.theme}
                aria-keyshortcuts="T"
                className={RAIL_SELECT_TRIGGER_CLASS}
              >
                <SelectValue>
                  {(value: AppearanceMode | null) => {
                    if (!value) return null;
                    const Icon =
                      value === "system" ? MonitorIcon : value === "light" ? SunIcon : MoonIcon;
                    const label =
                      appearanceItems.find((item) => item.value === value)?.label ?? value;
                    return (
                      <ValueFlip valueKey={value}>
                        <Icon className="size-4" />
                        <span className="truncate">{label}</span>
                      </ValueFlip>
                    );
                  }}
                </SelectValue>
                <Kbd
                  aria-hidden
                  className={`hidden sm:inline-flex transition-transform duration-fast ${
                    themeKeyPulse.pulsing ? "scale-90" : ""
                  }`}
                >
                  T
                </Kbd>
              </SelectTrigger>
              <SelectContent align="end" alignItemWithTrigger={false}>
                <SelectItem value="system">
                  <MonitorIcon className="size-4" />
                  {t.system}
                </SelectItem>
                <SelectItem value="light">
                  <SunIcon className="size-4" />
                  {t.light}
                </SelectItem>
                <SelectItem value="dark">
                  <MoonIcon className="size-4" />
                  {t.dark}
                </SelectItem>
              </SelectContent>
            </Select>
          </ControlRow>

          <Collapsible open={customExpanded} onOpenChange={setCustomExpanded} className="px-2 py-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-site-body inline-flex min-w-0 items-center gap-1.5 text-(--ff-subtle)">
                <span>{t.accent}</span>
                <ValueFlip valueKey={activeAccentLabel} className="text-(--ff-fg)">
                  <span className="truncate">· {activeAccentLabel.replace("PalmPay ", "")}</span>
                </ValueFlip>
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <CollapsibleTrigger
                  render={
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        customExpanded || themeState.type === "custom" ? "secondary" : "outline"
                      }
                      className="h-5 gap-1 px-1.5 font-mono text-[10px]"
                    />
                  }
                >
                  <PaletteIcon className="size-2.5" />
                  <span>{t.customToggle}</span>
                </CollapsibleTrigger>
                <Kbd
                  aria-hidden
                  className={`hidden sm:inline-flex transition-transform duration-fast ${
                    accentKeyPulse.pulsing ? "scale-90" : ""
                  }`}
                >
                  A
                </Kbd>
              </div>
            </div>

            <ToggleGroup
              value={accentValue}
              onValueChange={(values) => {
                const next = values[0] as ThemePreset | undefined;
                if (next) handleSelectPreset(next);
              }}
              className="mt-1.5 w-full justify-between rounded-[min(var(--ff-radius),8px)] bg-(--ff-surface-1) px-2.5 py-2"
              spacing={0}
            >
              {THEME_PRESET_ORDER.map((preset) => {
                const cfg = THEME_PRESETS[preset];
                const selected = themeState.type === "preset" && themeState.value === preset;
                return (
                  <Tooltip key={preset}>
                    <TooltipTrigger
                      render={
                        <ToggleGroupItem
                          value={preset}
                          aria-label={cfg.label}
                          className={`size-6 min-w-0 rounded-full p-0 shadow-none transition-transform duration-fast hover:scale-110 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-primary aria-pressed:bg-transparent ${
                            selected
                              ? "scale-105 ring-2 ring-(--ff-fg) ring-offset-2 ring-offset-(--ff-surface-1)"
                              : "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)]"
                          }`}
                          style={{ backgroundColor: resolveThemeCss(preset) }}
                        />
                      }
                    >
                      {selected ? <CheckIcon className="size-3 text-inverse" /> : null}
                    </TooltipTrigger>
                    <TooltipContent>{cfg.label}</TooltipContent>
                  </Tooltip>
                );
              })}
            </ToggleGroup>

            <CollapsibleContent>
              <div className="mt-1 rounded-[min(var(--ff-radius),8px)] border border-(--ff-hairline) bg-(--ff-surface-1)/75 p-2">
                <Label className="mb-2 flex cursor-pointer items-center justify-between gap-2 text-[11px] font-normal text-(--ff-muted)">
                  <span>{t.dualMode}</span>
                  <Switch
                    size="sm"
                    checked={dualMode}
                    onCheckedChange={(checked) => {
                      const nextDual = Boolean(checked);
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
                  />
                </Label>

                <div className={`t-input-wrap space-y-1.5 ${hexErrorChannel ? "is-error" : ""}`}>
                  <div className="flex items-center gap-1.5">
                    {dualMode && <SunIcon className="size-3.5 shrink-0 text-(--ff-subtle)" />}
                    <Input
                      type="color"
                      aria-label="Light accent color"
                      value={pickerLight}
                      onChange={(e) => handleCustomColorChange("light", e.target.value)}
                      className="size-6 shrink-0 cursor-pointer rounded-sm border border-(--ff-hairline) bg-transparent p-0.5 shadow-none"
                    />
                    <Input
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
                      className={`t-input pp-tabular-nums h-6 flex-1 font-mono text-[11px] ${
                        hexErrorChannel === "light" ? "is-error" : ""
                      }`}
                    />
                  </div>

                  {dualMode && (
                    <div className="flex items-center gap-1.5">
                      <MoonIcon className="size-3.5 shrink-0 text-(--ff-subtle)" />
                      <Input
                        type="color"
                        aria-label="Dark accent color"
                        value={pickerDark}
                        onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                        className="size-6 shrink-0 cursor-pointer rounded-sm border border-(--ff-hairline) bg-transparent p-0.5 shadow-none"
                      />
                      <Input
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
                        className={`t-input pp-tabular-nums h-6 flex-1 font-mono text-[11px] ${
                          hexErrorChannel === "dark" ? "is-error" : ""
                        }`}
                      />
                    </div>
                  )}

                  <p role="alert" className="t-error-msg text-[10.5px] leading-3.5 text-error">
                    {t.hexError}
                  </p>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          <ControlRow label={t.shape}>
            <Select
              items={shapeItems}
              value={settings.shape}
              onOpenChange={onPopupOpenChange}
              onValueChange={(value) => {
                if (value) setShape(value as ShapePreset);
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={t.shape}
                aria-keyshortcuts="R"
                className={RAIL_SELECT_TRIGGER_CLASS}
              >
                <SelectValue>
                  {(value: ShapePreset | null) => {
                    if (!value) return null;
                    const label = shapeItems.find((item) => item.value === value)?.label ?? value;
                    return (
                      <ValueFlip valueKey={value}>
                        <CornerGlyph kind={value} />
                        <span className="truncate">{label}</span>
                      </ValueFlip>
                    );
                  }}
                </SelectValue>
                <Kbd
                  aria-hidden
                  className={`hidden sm:inline-flex transition-transform duration-fast ${
                    shapeKeyPulse.pulsing ? "scale-90" : ""
                  }`}
                >
                  R
                </Kbd>
              </SelectTrigger>
              <SelectContent align="end" alignItemWithTrigger={false}>
                <SelectItem value="sharp">
                  <CornerGlyph kind="sharp" />
                  {t.shapeSharp}
                </SelectItem>
                <SelectItem value="default">
                  <CornerGlyph kind="default" />
                  {t.shapeDefault}
                </SelectItem>
                <SelectItem value="pill">
                  <CornerGlyph kind="pill" />
                  {t.shapePill}
                </SelectItem>
              </SelectContent>
            </Select>
          </ControlRow>

          <ControlRow label={t.font}>
            <DocsFontSelect
              className={RAIL_SELECT_TRIGGER_CLASS}
              aria-label={t.font}
              aria-keyshortcuts="F"
            >
              <Kbd
                aria-hidden
                className={`hidden sm:inline-flex transition-transform duration-fast ${
                  fontKeyPulse.pulsing ? "scale-90" : ""
                }`}
              >
                F
              </Kbd>
            </DocsFontSelect>
          </ControlRow>

          {font === "custom" && custom ? (
            <ControlRow label={t.fontWeight}>
              <DocsFontWeightSelect
                className={RAIL_SELECT_TRIGGER_CLASS}
                aria-label={t.fontWeight}
              />
            </ControlRow>
          ) : null}

          <ControlRow label={t.language}>
            <Select
              items={languageItems}
              value={locale}
              onOpenChange={onPopupOpenChange}
              onValueChange={(value) => {
                if (!value) return;
                const nextLang = value as DocLocale;
                if (nextLang !== locale) {
                  void navigate({ to: switchLangPath(nextLang) as never });
                }
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={t.language}
                aria-keyshortcuts="L"
                className={RAIL_SELECT_TRIGGER_CLASS}
              >
                <SelectValue />
                <Kbd
                  aria-hidden
                  className={`hidden sm:inline-flex transition-transform duration-fast ${
                    langKeyPulse.pulsing ? "scale-90" : ""
                  }`}
                >
                  L
                </Kbd>
              </SelectTrigger>
              <SelectContent align="end" alignItemWithTrigger={false}>
                <SelectItem value="zh">中文</SelectItem>
                <SelectItem value="en">EN</SelectItem>
              </SelectContent>
            </Select>
          </ControlRow>
        </RailFluidScope>

        <div className="mt-3.5 flex flex-col gap-1.5 px-2 pt-1">
          <RailHairline className="mx-0 mb-2" />
          <Button
            type="button"
            variant="default"
            onClick={() => void handleCopyPrompt()}
            data-copied={promptCopied ? "true" : undefined}
            className="w-full justify-between"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
              {promptCopied ? <CheckIcon className="shrink-0" /> : <CopyIcon className="shrink-0" />}
              <span className="truncate">{t.copyPrompt}</span>
            </span>
            {isModified && (
              <Badge
                variant="secondary"
                className="h-4.5 rounded-sm bg-container/20 px-1.5 text-[9.5px] leading-none text-inverse"
              >
                {t.promptCustomized}
              </Badge>
            )}
          </Button>

          <Collapsible open={isModified}>
            <CollapsibleContent>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void handleCopyConfig()}
                className="mt-0.5 w-full justify-center"
              >
                {configCopied ? (
                  <CheckIcon className="shrink-0 text-primary" />
                ) : (
                  <CodeChevronsIcon className="shrink-0 text-(--ff-subtle)" />
                )}
                <span className={configCopied ? "text-primary" : undefined}>{t.copyConfig}</span>
              </Button>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </TooltipProvider>
  );
}
