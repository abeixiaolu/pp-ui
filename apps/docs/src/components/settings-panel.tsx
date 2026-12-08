import { useEffect, useRef } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import {
  useDocsSettings,
  type AppearanceMode,
  type ShapePreset,
  type SurfaceStyle,
} from "@/lib/docs-settings";
import type { DocLocale } from "@/lib/docs-source";

const COPY = {
  zh: {
    title: "实时设置",
    reset: "重置",
    theme: "外观",
    system: "自动",
    light: "浅色",
    dark: "深色",
    shape: "圆角形状",
    shapeSharp: "直角",
    shapeDefault: "标准",
    shapeRounded: "圆润",
    shapePill: "胶囊",
    density: "尺寸密度",
    densityDefault: "标准",
    densityCompact: "紧凑",
    style: "视觉风格",
    styleFluid: "悬浮",
    styleFlat: "平面",
    styleBordered: "描边",
    language: "语言",
  },
  en: {
    title: "Settings",
    reset: "Reset",
    theme: "Theme",
    system: "Auto",
    light: "Light",
    dark: "Dark",
    shape: "Shape",
    shapeSharp: "Sharp",
    shapeDefault: "Default",
    shapeRounded: "Round",
    shapePill: "Pill",
    density: "Size",
    densityDefault: "Default",
    densityCompact: "Compact",
    style: "Style",
    styleFluid: "Fluid",
    styleFlat: "Flat",
    styleBordered: "Border",
    language: "Language",
  },
} as const;

const APPEARANCE_ORDER: AppearanceMode[] = ["system", "light", "dark"];
const SHAPE_ORDER: ShapePreset[] = ["sharp", "default", "rounded", "pill"];
const STYLE_ORDER: SurfaceStyle[] = ["fluid", "flat", "bordered"];

function KeyChip({ shortcut }: { shortcut: string }) {
  return (
    <kbd className="hidden h-4 min-w-4 items-center justify-center rounded-[1px] bg-[var(--ff-hover)] px-1 font-mono text-[9.5px] text-[var(--ff-subtle)] sm:inline-flex">
      {shortcut}
    </kbd>
  );
}

export function SettingsPanel({ locale }: { locale: DocLocale }) {
  const { settings, setAppearance, setShape, setDensity, setSurfaceStyle, resetAll, isModified } =
    useDocsSettings();
  const location = useLocation();
  const pathname = location.pathname;
  const t = COPY[locale];

  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Keyboard shortcuts inspired by pp-admin-ui right-panel: T (theme), R (shape/radius), S (size), V (style)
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
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setAppearance, setShape, setDensity, setSurfaceStyle]);

  const switchLangPath = (targetLang: DocLocale) => {
    if (pathname.startsWith("/zh")) {
      return pathname.replace(/^\/zh/, `/${targetLang}`);
    }
    if (pathname.startsWith("/en")) {
      return pathname.replace(/^\/en/, `/${targetLang}`);
    }
    return `/${targetLang}/docs`;
  };

  return (
    <div className="flex flex-col gap-3.5 border-t border-[var(--ff-hairline)] pt-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] leading-[14px] tracking-[0.02em] text-[var(--ff-subtle)] select-none">
          {t.title}
        </span>
        {isModified && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--ff-muted)] transition-colors hover:text-[var(--ff-fg)]"
          >
            <RotateCcw className="size-3" />
            <span>{t.reset}</span>
          </button>
        )}
      </div>

      {/* Appearance (System / Light / Dark) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] leading-[14px]">
          <span className="text-[var(--ff-subtle)] select-none">{t.theme}</span>
          <KeyChip shortcut="T" />
        </div>
        <div className="grid grid-cols-3 gap-0.5 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] p-0.5">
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
                onClick={() => setAppearance(value)}
                aria-pressed={active}
                className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-[var(--ff-radius)] text-[11.5px] transition-colors duration-75 ${
                  active
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                }`}
              >
                <Icon className="size-3 stroke-[1.6]" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Color Presets + Custom Picker */}
      <ThemeSwitcher locale={locale} />

      {/* Shape / Radius */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] leading-[14px]">
          <span className="text-[var(--ff-subtle)] select-none">{t.shape}</span>
          <KeyChip shortcut="R" />
        </div>
        <div className="grid grid-cols-4 gap-0.5 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] p-0.5">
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
                onClick={() => setShape(value)}
                aria-pressed={active}
                className={`inline-flex h-7 cursor-pointer items-center justify-center rounded-[var(--ff-radius)] text-[11px] transition-colors duration-75 ${
                  active
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size / Density */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] leading-[14px]">
          <span className="text-[var(--ff-subtle)] select-none">{t.density}</span>
          <KeyChip shortcut="S" />
        </div>
        <div className="grid grid-cols-2 gap-0.5 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] p-0.5">
          {(
            [
              { value: "default", label: t.densityDefault },
              { value: "compact", label: t.densityCompact },
            ] as const
          ).map(({ value, label }) => {
            const active = settings.density === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setDensity(value)}
                aria-pressed={active}
                className={`inline-flex h-7 cursor-pointer items-center justify-center rounded-[var(--ff-radius)] text-[11.5px] transition-colors duration-75 ${
                  active
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Surface Style */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] leading-[14px]">
          <span className="text-[var(--ff-subtle)] select-none">{t.style}</span>
          <KeyChip shortcut="V" />
        </div>
        <div className="grid grid-cols-3 gap-0.5 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] p-0.5">
          {(
            [
              { value: "fluid", label: t.styleFluid },
              { value: "flat", label: t.styleFlat },
              { value: "bordered", label: t.styleBordered },
            ] as const
          ).map(({ value, label }) => {
            const active = settings.surfaceStyle === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setSurfaceStyle(value)}
                aria-pressed={active}
                className={`inline-flex h-7 cursor-pointer items-center justify-center rounded-[var(--ff-radius)] text-[11.5px] transition-colors duration-75 ${
                  active
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Language Switcher */}
      <div className="flex flex-col gap-1.5">
        <div className="text-[11px] leading-[14px] text-[var(--ff-subtle)] select-none">
          {t.language}
        </div>
        <div className="grid grid-cols-2 gap-0.5 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] p-0.5">
          <Link
            to={switchLangPath("zh") as never}
            className={`inline-flex h-7 items-center justify-center rounded-[var(--ff-radius)] text-[11.5px] transition-colors duration-75 ${
              locale === "zh"
                ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
            }`}
          >
            中文
          </Link>
          <Link
            to={switchLangPath("en") as never}
            className={`inline-flex h-7 items-center justify-center rounded-[var(--ff-radius)] text-[11.5px] transition-colors duration-75 ${
              locale === "en"
                ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
            }`}
          >
            English
          </Link>
        </div>
      </div>
    </div>
  );
}
