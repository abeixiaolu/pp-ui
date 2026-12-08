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
  Copy,
  Layers,
  Monitor,
  Moon,
  RectangleHorizontal,
  RotateCcw,
  Square,
  Sun,
} from "lucide-react";
import {
  useDocsSettings,
  type AppearanceMode,
  type ShapePreset,
  type SurfaceStyle,
} from "@/lib/docs-settings";
import type { DocLocale } from "@/lib/docs-source";
import { expandHex, HEX_COLOR_RE, useDocTheme } from "@/lib/theme-store";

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
    dualMode: "分别设置 Light / Dark",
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
    dualMode: "Separate Light / Dark",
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
  },
} as const;

const INSTALL_PROMPT_RAW = [
  "Install and configure Palm UI (@palmpay/ui) in this project:",
  "1. Run `pnpm add @palmpay/ui`.",
  '2. Import `@palmpay/ui/tokens.css` right after `@import "tailwindcss";` in the global CSS entry.',
  "3. Wrap the app root with `<ConfigProvider>` from `@palmpay/ui` and read `/llms.txt` for available components and `--pp-*` semantic tokens.",
].join("\n");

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
  options: readonly SelectOption<T>[];
  openMenu: OpenMenuId;
  setOpenMenu: (next: OpenMenuId) => void;
  onSelect: (value: T) => void;
  onRowPointerOver: (e: React.PointerEvent<HTMLElement>) => void;
}) {
  const isOpen = openMenu === id;
  const activeOption = options.find((opt) => opt.value === value) ?? options[0];
  const ActiveIcon = activeOption?.Icon;

  return (
    <div className="relative z-10">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onPointerOver={onRowPointerOver}
        onClick={() => setOpenMenu(isOpen ? null : id)}
        className={`group/row flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ff-radius)] px-2 text-[13px] leading-[20px] outline-none focus-visible:ring-1 focus-visible:ring-primary ${
          isOpen ? "bg-[var(--ff-active)]" : ""
        }`}
      >
        <span className="shrink-0 text-[var(--ff-subtle)] transition-colors duration-75 group-hover/row:text-[var(--ff-muted)]">
          {label}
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

      {isOpen && (
        <div
          role="menu"
          aria-label={label}
          className="absolute right-0 top-full z-50 mt-1 min-w-[164px] rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] p-1 shadow-[var(--ff-shadow-popover)]"
        >
          {options.map((opt) => {
            const OptIcon = opt.Icon;
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onSelect(opt.value);
                  setOpenMenu(null);
                }}
                className={`flex h-7 w-full cursor-pointer items-center justify-between gap-2 rounded-[min(var(--ff-radius),4px)] px-2 text-[12.5px] transition-colors duration-75 ${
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
    showToast,
  } = useDocsSettings();
  const { themeState, commitTheme } = useDocTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const t = COPY[locale];

  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [dualMode, setDualMode] = useState(false);
  const [lightInput, setLightInput] = useState("#6A35FF");
  const [darkInput, setDarkInput] = useState("#8B5CF6");

  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef(settings);
  const themeRef = useRef(themeState);

  useEffect(() => {
    settingsRef.current = settings;
    themeRef.current = themeState;
  }, [settings, themeState]);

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
        showToast("A", `Accent: ${THEME_PRESETS[nextPreset].label}`);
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
    if (themeState.type === "custom") {
      setLightInput(themeState.light);
      setDarkInput(themeState.dark);
      setDualMode(themeState.dual);
    } else {
      const cfg = THEME_PRESETS[themeState.value];
      setLightInput(cfg.light);
      setDarkInput(cfg.dark);
      setDualMode(cfg.light !== cfg.dark);
    }
    setOpenMenu("accent");
  };

  const handleSelectPreset = (preset: ThemePreset) => {
    commitTheme({ type: "preset", value: preset });
    const cfg = THEME_PRESETS[preset];
    setLightInput(cfg.light);
    setDarkInput(cfg.dark);
    setDualMode(cfg.light !== cfg.dark);
  };

  const handleCustomColorChange = (channel: "light" | "dark", rawValue: string) => {
    const normalized = rawValue.startsWith("#") ? rawValue : `#${rawValue}`;
    const nextLight = channel === "light" ? normalized : lightInput;
    const nextDark = channel === "dark" ? normalized : dualMode ? darkInput : normalized;

    if (channel === "light") {
      setLightInput(normalized);
      if (!dualMode) setDarkInput(normalized);
    } else {
      setDarkInput(normalized);
    }

    if (HEX_COLOR_RE.test(nextLight) && HEX_COLOR_RE.test(nextDark)) {
      commitTheme({
        type: "custom",
        light: expandHex(nextLight),
        dark: expandHex(nextDark),
        dual: dualMode,
      });
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_PROMPT_RAW);
      setPromptCopied(true);
      window.setTimeout(() => setPromptCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const activeAccentLabel =
    themeState.type === "preset" ? THEME_PRESETS[themeState.value].label : t.customAccent;

  const pickerLight = HEX_COLOR_RE.test(lightInput) ? expandHex(lightInput) : "#6A35FF";
  const pickerDark = HEX_COLOR_RE.test(darkInput) ? expandHex(darkInput) : pickerLight;

  return (
    <div ref={panelRef} className="flex flex-col">
      {/* Group Header (matches left sidebar group header: foreground title + right action + hairline) */}
      <div className="flex h-8 items-center justify-between pl-2 pr-1">
        <h2
          className="text-[12px] leading-[18px] text-[var(--ff-fg)] select-none"
          style={{ fontVariationSettings: "'wght' 500, 'opsz' 14" }}
        >
          {t.title}
        </h2>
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

        {/* Accent (Swatch + Custom Popover) */}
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
            <span className="shrink-0 text-[var(--ff-subtle)] transition-colors duration-75 group-hover/row:text-[var(--ff-muted)]">
              {t.accent}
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

          {openMenu === "accent" && (
            <div className="absolute right-0 top-full z-50 mt-1 w-[232px] rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] p-3 shadow-[var(--ff-shadow-popover)]">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[11.5px] font-medium text-[var(--ff-fg)]">{t.accent}</span>
                <button
                  type="button"
                  onClick={() => handleSelectPreset(DEFAULT_THEME_PRESET)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--ff-subtle)] hover:text-[var(--ff-fg)]"
                >
                  <RotateCcw className="size-3" />
                  <span>{locale === "zh" ? "重置" : "Reset"}</span>
                </button>
              </div>

              <div className="mb-3 grid grid-cols-6 gap-1.5">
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
                      className={`flex size-7 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 ${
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

              <label className="mb-2.5 flex cursor-pointer items-center justify-between gap-2 rounded-[min(var(--ff-radius),4px)] bg-[var(--ff-surface-1)] px-2 py-1.5 text-[11px] text-[var(--ff-muted)]">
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

              <div className="space-y-1.5">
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
                    type="text"
                    aria-label="Light accent hex"
                    value={lightInput}
                    onChange={(e) => handleCustomColorChange("light", e.target.value)}
                    className="pp-tabular-nums h-7 min-w-0 flex-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 font-mono text-[11.5px] text-[var(--ff-fg)] outline-none focus:border-primary"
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
                      type="text"
                      aria-label="Dark accent hex"
                      value={darkInput}
                      onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                      className="pp-tabular-nums h-7 min-w-0 flex-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 font-mono text-[11.5px] text-[var(--ff-fg)] outline-none focus:border-primary"
                    />
                  </div>
                )}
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

      {/* Starter Prompt CTA matching fluidfunctionalism.com / pp-admin-ui right panel */}
      <button
        type="button"
        onClick={() => void handleCopyPrompt()}
        data-copied={promptCopied ? "true" : undefined}
        className="ff-btn ff-btn-tint mt-3 w-full"
      >
        <span aria-hidden="true" className="ff-btn-bg" />
        {promptCopied ? (
          <>
            <Check className="size-3.5 text-primary" />
            <span>{t.copiedPrompt}</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" />
            <span>{t.copyPrompt}</span>
          </>
        )}
      </button>
    </div>
  );
}
