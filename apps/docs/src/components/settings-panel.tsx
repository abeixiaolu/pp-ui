import { useEffect, useRef, useState, type ComponentType } from "react";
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
  ChevronDown,
  Circle,
  Code2,
  Copy,
  Layers,
  Monitor,
  Moon,
  Palette,
  RectangleHorizontal,
  RotateCcw,
  Square,
  Sun,
} from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import {
  DEFAULT_DOCS_SETTINGS,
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
    title: "自定义设置",
    reset: "重置默认",
    theme: "主题",
    system: "跟随系统",
    light: "浅色",
    dark: "深色",
    language: "语言",
    accent: "主题色",
    customAccent: "自定义",
    customToggle: "自定义色值",
    dualMode: "分别设置 Light / Dark",
    hexError: "请输入有效十六进制色值，如 #6A35FF",
    shape: "圆角",
    shapeSharp: "直角",
    shapeDefault: "标准",
    shapeRounded: "圆润",
    shapePill: "胶囊",
    density: "尺寸",
    densityDefault: "标准",
    densityCompact: "紧凑",
    style: "风格",
    styleFluid: "悬浮",
    styleFlat: "平面",
    styleBordered: "描边",
    copyPrompt: "复制 AI 安装提示词",
    copiedPrompt: "已复制安装提示词",
    promptCustomized: "已含当前配置",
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
    theme: "Theme",
    system: "System",
    light: "Light",
    dark: "Dark",
    language: "Language",
    accent: "Accent",
    customAccent: "Custom",
    customToggle: "Custom hex color",
    dualMode: "Separate Light / Dark",
    hexError: "Use a valid hex color like #6A35FF",
    shape: "Radius",
    shapeSharp: "Sharp",
    shapeDefault: "Default",
    shapeRounded: "Rounded",
    shapePill: "Pill",
    density: "Size",
    densityDefault: "Default",
    densityCompact: "Compact",
    style: "Style",
    styleFluid: "Fluid",
    styleFlat: "Flat",
    styleBordered: "Bordered",
    copyPrompt: "Copy install prompt",
    copiedPrompt: "Copied prompt",
    promptCustomized: "With tweaks",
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

type OpenMenuId = "theme" | "language" | "accent" | "shape" | "density" | "style" | null;

function KeyCap({ children }: { children: string }) {
  return (
    <kbd
      aria-hidden="true"
      className="hidden h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1 font-mono text-[10px] leading-none text-[var(--ff-subtle)] sm:inline-flex"
    >
      {children}
    </kbd>
  );
}

interface SelectOption<T extends string> {
  value: T;
  label: string;
  Icon?: ComponentType<{ className?: string }>;
}

function SettingSelectRow<T extends string>({
  id,
  label,
  shortcut,
  value,
  modified,
  options,
  openMenu,
  setOpenMenu,
  onSelect,
  onRowPointerOver,
}: {
  id: Exclude<OpenMenuId, null | "accent">;
  label: string;
  shortcut: string;
  value: T;
  modified?: boolean;
  options: readonly SelectOption<T>[];
  openMenu: OpenMenuId;
  setOpenMenu: (next: OpenMenuId) => void;
  onSelect: (value: T) => void;
  onRowPointerOver: (e: React.PointerEvent<HTMLElement>) => void;
}) {
  const isOpen = openMenu === id;
  const { mounted, stateClass } = useAnimatedPresence(isOpen, 150);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const focusIdxRef = useRef(0);

  const activeOption = options.find((opt) => opt.value === value) ?? options[0];
  const ActiveIcon = activeOption?.Icon;

  // Focus selected option when menu opens
  useEffect(() => {
    if (!isOpen) return;
    const selectedIdx = Math.max(
      0,
      options.findIndex((o) => o.value === value)
    );
    focusIdxRef.current = selectedIdx;
    const raf = window.requestAnimationFrame(() => {
      itemRefs.current[selectedIdx]?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen, options, value]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (focusIdxRef.current + 1) % options.length;
      focusIdxRef.current = next;
      itemRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = (focusIdxRef.current - 1 + options.length) % options.length;
      focusIdxRef.current = next;
      itemRefs.current[next]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      focusIdxRef.current = 0;
      itemRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = options.length - 1;
      focusIdxRef.current = last;
      itemRefs.current[last]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpenMenu(null);
      triggerRef.current?.focus();
    }
  };

  return (
    <div className="relative z-10">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onPointerOver={onRowPointerOver}
        onClick={() => setOpenMenu(isOpen ? null : id)}
        className={`group/row flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ff-radius)] px-2 text-[13px] leading-[20px] outline-none focus-visible:ring-1 focus-visible:ring-primary ${
          isOpen ? "bg-[var(--ff-active)]" : ""
        }`}
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--ff-subtle)] transition-colors duration-75 group-hover/row:text-[var(--ff-muted)]">
          <span>{label}</span>
          {modified && <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />}
        </span>
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[var(--ff-fg)]">
            {ActiveIcon && (
              <ActiveIcon className="size-3.5 shrink-0 stroke-[1.5] text-[var(--ff-subtle)] transition-colors group-hover/row:text-[var(--ff-fg)]" />
            )}
            <span className="truncate">{activeOption?.label}</span>
          </span>
          <KeyCap>{shortcut}</KeyCap>
          <ChevronDown
            className={`size-3.5 shrink-0 text-[var(--ff-subtle)] transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[var(--ff-fg)]" : "group-hover/row:text-[var(--ff-fg)]"
            }`}
          />
        </span>
      </button>

      {mounted && (
        <div
          role="menu"
          tabIndex={-1}
          aria-label={label}
          data-origin="top-right"
          onKeyDown={handleMenuKeyDown}
          className={`t-dropdown absolute right-0 top-full z-50 mt-1 min-w-[164px] rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] p-1 shadow-[var(--ff-shadow-popover)] ${stateClass}`}
        >
          {options.map((opt, idx) => {
            const OptIcon = opt.Icon;
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onMouseEnter={() => {
                  focusIdxRef.current = idx;
                }}
                onClick={() => {
                  onSelect(opt.value);
                  setOpenMenu(null);
                  triggerRef.current?.focus();
                }}
                className={`flex h-7 w-full cursor-pointer items-center justify-between gap-2 rounded-[min(var(--ff-radius),4px)] px-2 text-[12.5px] outline-none transition-colors duration-75 focus-visible:bg-[var(--ff-hover)] focus-visible:text-[var(--ff-fg)] ${
                  selected
                    ? "bg-[var(--ff-active)] text-[var(--ff-fg)]"
                    : "text-[var(--ff-muted)] hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {OptIcon && <OptIcon className="size-3.5 stroke-[1.6]" />}
                  <span>{opt.label}</span>
                </span>
                {selected && <Check className="size-3.5 text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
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

  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [configCopied, setConfigCopied] = useState(false);
  const [customExpanded, setCustomExpanded] = useState(false);
  const [dualMode, setDualMode] = useState(false);
  const [lightInput, setLightInput] = useState("#6A35FF");
  const [darkInput, setDarkInput] = useState("#8B5CF6");
  const [hexErrorChannel, setHexErrorChannel] = useState<"light" | "dark" | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const lightInputRef = useRef<HTMLInputElement>(null);
  const darkInputRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef(settings);
  const themeRef = useRef(themeState);
  const promptTimerRef = useRef<number | null>(null);
  const configTimerRef = useRef<number | null>(null);

  const accentPresence = useAnimatedPresence(openMenu === "accent", 150);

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

  // Close open popover on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const switchLangPath = (targetLang: DocLocale) => {
    if (pathname.startsWith("/zh")) {
      return pathname.replace(/^\/zh/, `/${targetLang}`);
    }
    if (pathname.startsWith("/en")) {
      return pathname.replace(/^\/en/, `/${targetLang}`);
    }
    return `/${targetLang}/docs`;
  };

  // Keyboard shortcuts aligned with fluidfunctionalism.com & pp-admin-ui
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

  const handleRowPointerOver = (e: React.PointerEvent<HTMLElement>) => {
    if (openMenu) return;
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return;
    const lRect = list.getBoundingClientRect();
    const rRect = e.currentTarget.getBoundingClientRect();
    pill.style.width = `${rRect.width}px`;
    pill.style.height = `${rRect.height}px`;
    pill.style.transform = `translate3d(${rRect.left - lRect.left}px, ${rRect.top - lRect.top}px, 0)`;
    pill.style.opacity = "1";
  };

  const handleListLeave = () => {
    if (pillRef.current) {
      pillRef.current.style.opacity = "0";
    }
  };

  const handleOpenAccent = () => {
    if (openMenu === "accent") {
      setOpenMenu(null);
      return;
    }
    setHexErrorChannel(null);
    if (themeState.type === "custom") {
      setLightInput(themeState.light);
      setDarkInput(themeState.dark);
      setDualMode(themeState.dual);
      setCustomExpanded(true);
    } else {
      const cfg = THEME_PRESETS[themeState.value];
      setLightInput(cfg.light);
      setDarkInput(cfg.dark);
      setDualMode(cfg.light !== cfg.dark);
      setCustomExpanded(false);
    }
    setOpenMenu("accent");
  };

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

  const accentModified = themeState.type !== "preset" || themeState.value !== DEFAULT_THEME_PRESET;
  const activeAccentLabel =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].label : t.customAccent;

  const pickerLight = HEX_COLOR_RE.test(lightInput) ? expandHex(lightInput) : "#6A35FF";
  const pickerDark = HEX_COLOR_RE.test(darkInput) ? expandHex(darkInput) : pickerLight;

  return (
    <div ref={panelRef} className="flex flex-col">
      {/* Group Header */}
      <div className="flex h-8 items-center justify-between pl-2 pr-1">
        <div className="flex items-center gap-1.5 select-none">
          <h2
            className="text-[12px] leading-[18px] text-[var(--ff-fg)]"
            style={{ fontVariationSettings: "'wght' 500, 'opsz' 14" }}
          >
            {t.title}
          </h2>
          {isModified && (
            <span
              className="pp-tabular-nums inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary/14 px-1 font-mono text-[10px] font-medium text-primary"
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
      <div aria-hidden="true" className="mb-1.5 ml-2 mr-1 h-px shrink-0 bg-[var(--ff-hairline)]" />

      {/* Shared Fluid Hover Settings List */}
      <div
        ref={listRef}
        onPointerLeave={handleListLeave}
        className="relative flex flex-col gap-0.5 select-none"
      >
        <div
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />

        {/* Theme */}
        <SettingSelectRow
          id="theme"
          label={t.theme}
          shortcut="T"
          value={settings.appearance}
          modified={settings.appearance !== DEFAULT_DOCS_SETTINGS.appearance}
          options={[
            { value: "system", label: t.system, Icon: Monitor },
            { value: "light", label: t.light, Icon: Sun },
            { value: "dark", label: t.dark, Icon: Moon },
          ]}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          onSelect={(v) => setAppearance(v)}
          onRowPointerOver={handleRowPointerOver}
        />

        {/* Language */}
        <SettingSelectRow
          id="language"
          label={t.language}
          shortcut="L"
          value={locale}
          options={[
            { value: "zh", label: "中文" },
            { value: "en", label: "English" },
          ]}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          onSelect={(v) => {
            if (v !== locale) {
              void navigate({ to: switchLangPath(v) as never });
            }
          }}
          onRowPointerOver={handleRowPointerOver}
        />

        {/* Accent (Swatch + Progressive Custom Popover) */}
        <div className="relative z-10">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMenu === "accent"}
            onPointerOver={handleRowPointerOver}
            onClick={handleOpenAccent}
            className={`group/row flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ff-radius)] px-2 text-[13px] leading-[20px] outline-none focus-visible:ring-1 focus-visible:ring-primary ${
              openMenu === "accent" ? "bg-[var(--ff-active)]" : ""
            }`}
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--ff-subtle)] transition-colors duration-75 group-hover/row:text-[var(--ff-muted)]">
              <span>{t.accent}</span>
              {accentModified && (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              )}
            </span>
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[var(--ff-fg)]">{activeAccentLabel}</span>
              <KeyCap>A</KeyCap>
              <span
                aria-hidden="true"
                className="size-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]"
                style={{ backgroundColor: "var(--pp-primary)" }}
              />
            </span>
          </button>

          {accentPresence.mounted && (
            <div
              data-origin="top-right"
              className={`t-dropdown absolute right-0 top-full z-50 mt-1 w-[240px] rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] p-3 shadow-[var(--ff-shadow-popover)] ${accentPresence.stateClass}`}
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[11.5px] font-medium text-[var(--ff-fg)]">{t.accent}</span>
                {accentModified && (
                  <button
                    type="button"
                    onClick={() => handleSelectPreset(DEFAULT_THEME_PRESET, themeState)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--ff-subtle)] hover:text-[var(--ff-fg)]"
                  >
                    <RotateCcw className="size-3" />
                    <span>{isZh ? "重置" : "Reset"}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-6 gap-1.5">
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
                      className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        selected
                          ? "ring-2 ring-[var(--ff-fg)] ring-offset-2 ring-offset-[var(--ff-surface-2)]"
                          : "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]"
                      }`}
                      style={{ backgroundColor: resolveThemeCss(preset) }}
                    >
                      {selected && <Check className="size-3.5 stroke-[2.5] text-white" />}
                    </button>
                  );
                })}
              </div>

              {/* Progressive Disclosure for Custom Hex & Dual Light/Dark */}
              <div className="mt-3 border-t border-[var(--ff-hairline)] pt-2">
                <button
                  type="button"
                  aria-expanded={customExpanded}
                  onClick={() => setCustomExpanded((prev) => !prev)}
                  className="flex h-7 w-full cursor-pointer items-center justify-between rounded-[min(var(--ff-radius),4px)] px-1.5 text-[11.5px] text-[var(--ff-muted)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Palette className="size-3.5 text-[var(--ff-subtle)]" />
                    <span>{t.customToggle}</span>
                  </span>
                  <ChevronDown
                    className={`size-3.5 text-[var(--ff-subtle)] transition-transform duration-150 ${
                      customExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div className="ff-collapse" data-open={customExpanded ? "true" : "false"}>
                  <div className="pt-2">
                    <label className="mb-2 flex cursor-pointer items-center justify-between gap-2 rounded-[min(var(--ff-radius),4px)] bg-[var(--ff-surface-1)] px-2 py-1.5 text-[11px] text-[var(--ff-muted)]">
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
                        {dualMode && <Sun className="size-3.5 shrink-0 text-[var(--ff-subtle)]" />}
                        <input
                          type="color"
                          aria-label="Light accent color"
                          value={pickerLight}
                          onChange={(e) => handleCustomColorChange("light", e.target.value)}
                          className="size-7 shrink-0 cursor-pointer rounded-[4px] border border-[var(--ff-hairline)] bg-transparent p-0.5"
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
                          className={`t-input pp-tabular-nums h-7 min-w-0 flex-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 font-mono text-[11.5px] text-[var(--ff-fg)] outline-none focus:border-primary ${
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
                            className="size-7 shrink-0 cursor-pointer rounded-[4px] border border-[var(--ff-hairline)] bg-transparent p-0.5"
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
                            className={`t-input pp-tabular-nums h-7 min-w-0 flex-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 font-mono text-[11.5px] text-[var(--ff-fg)] outline-none focus:border-primary ${
                              hexErrorChannel === "dark" ? "is-error" : ""
                            }`}
                          />
                        </div>
                      )}

                      <p
                        role="alert"
                        className="t-error-msg text-[10.5px] leading-[14px] text-error"
                      >
                        {t.hexError}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Shape / Radius */}
        <SettingSelectRow
          id="shape"
          label={t.shape}
          shortcut="R"
          value={settings.shape}
          modified={settings.shape !== DEFAULT_DOCS_SETTINGS.shape}
          options={[
            { value: "sharp", label: t.shapeSharp, Icon: Square },
            { value: "default", label: t.shapeDefault, Icon: RectangleHorizontal },
            { value: "rounded", label: t.shapeRounded, Icon: RectangleHorizontal },
            { value: "pill", label: t.shapePill, Icon: Circle },
          ]}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          onSelect={(v) => setShape(v)}
          onRowPointerOver={handleRowPointerOver}
        />

        {/* Size / Density */}
        <SettingSelectRow<ComponentDensity>
          id="density"
          label={t.density}
          shortcut="S"
          value={settings.density}
          modified={settings.density !== DEFAULT_DOCS_SETTINGS.density}
          options={[
            { value: "default", label: t.densityDefault },
            { value: "compact", label: t.densityCompact },
          ]}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          onSelect={(v) => setDensity(v)}
          onRowPointerOver={handleRowPointerOver}
        />

        {/* Surface Style */}
        <SettingSelectRow
          id="style"
          label={t.style}
          shortcut="V"
          value={settings.surfaceStyle}
          modified={settings.surfaceStyle !== DEFAULT_DOCS_SETTINGS.surfaceStyle}
          options={[
            { value: "fluid", label: t.styleFluid, Icon: Layers },
            { value: "flat", label: t.styleFlat },
            { value: "bordered", label: t.styleBordered },
          ]}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          onSelect={(v) => setSurfaceStyle(v)}
          onRowPointerOver={handleRowPointerOver}
        />
      </div>

      {/* Intent-Driven, Context-Aware CTAs */}
      <div className="mt-3 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => void handleCopyPrompt()}
          data-copied={promptCopied ? "true" : undefined}
          className="ff-btn ff-btn-tint w-full justify-between px-2.5"
        >
          <span aria-hidden="true" className="ff-btn-bg" />
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
            {promptCopied ? (
              <Check className="size-3.5 shrink-0 text-primary" />
            ) : (
              <Copy className="size-3.5 shrink-0" />
            )}
            <span className="truncate">{promptCopied ? t.copiedPrompt : t.copyPrompt}</span>
          </span>
          {isModified && !promptCopied && (
            <span className="shrink-0 rounded-[4px] bg-primary/14 px-1.5 py-0.5 text-[10px] leading-none text-primary">
              {t.promptCustomized}
            </span>
          )}
        </button>

        {/* Progressive disclosure: when user customizes theme/density, offer 1-click JSX export */}
        <div className="ff-collapse" data-open={isModified ? "true" : "false"}>
          <div>
            <button
              type="button"
              onClick={() => void handleCopyConfig()}
              className="ff-btn ff-btn-ghost h-7 w-full justify-start px-2.5 text-[11.5px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              {configCopied ? (
                <>
                  <Check className="size-3.5 text-primary" />
                  <span className="text-primary">{t.copiedConfig}</span>
                </>
              ) : (
                <>
                  <Code2 className="size-3.5" />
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
