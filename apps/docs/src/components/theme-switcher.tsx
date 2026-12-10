"use client";

import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_THEME_PRESET,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  resolveThemeCss,
  type ThemePreset,
} from "@palmpay/ui";
import { CheckIcon, MoonIcon, PaletteIcon, RotateCcwIcon, SunIcon } from "@palmpay/icons";
import { expandHex, HEX_COLOR_RE, useDocTheme } from "@/lib/theme-store";

export function ThemeSwitcher({ locale = "zh" }: { locale?: "zh" | "en" }) {
  const isZh = locale === "zh";
  const { themeState, commitTheme } = useDocTheme();

  const [open, setOpen] = useState(false);
  const [dualMode, setDualMode] = useState(false);
  const [lightInput, setLightInput] = useState("#6A35FF");
  const [darkInput, setDarkInput] = useState("#8B5CF6");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelectPreset = (preset: ThemePreset) => {
    commitTheme({ type: "preset", value: preset });
    const config = THEME_PRESETS[preset];
    setLightInput(config.light);
    setDarkInput(config.dark);
    setDualMode(config.light !== config.dark);
  };

  const handleToggleOpen = () => {
    setOpen((prev) => {
      if (!prev) {
        if (themeState.type === "custom") {
          setLightInput(themeState.light);
          setDarkInput(themeState.dark);
          setDualMode(themeState.dual);
        } else {
          const config = THEME_PRESETS[themeState.value];
          setLightInput(config.light);
          setDarkInput(config.dark);
          setDualMode(config.light !== config.dark);
        }
      }
      return !prev;
    });
  };

  const handleCustomColorChange = (channel: "light" | "dark", rawValue: string) => {
    const normalized = rawValue.startsWith("#") ? rawValue : `#${rawValue}`;
    const nextLight = channel === "light" ? normalized : lightInput;
    const nextDark = channel === "dark" ? normalized : dualMode ? darkInput : normalized;

    if (channel === "light") {
      setLightInput(normalized);
      if (!dualMode) {
        setDarkInput(normalized);
      }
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

  const handleToggleDualMode = () => {
    const nextDual = !dualMode;
    setDualMode(nextDual);
    const validLight = HEX_COLOR_RE.test(lightInput) ? expandHex(lightInput) : "#6A35FF";
    const validDark = nextDual
      ? HEX_COLOR_RE.test(darkInput)
        ? expandHex(darkInput)
        : validLight
      : validLight;

    if (!nextDual) {
      setDarkInput(validLight);
    }

    commitTheme({
      type: "custom",
      light: validLight,
      dark: validDark,
      dual: nextDual,
    });
  };

  const handleReset = () => {
    handleSelectPreset(DEFAULT_THEME_PRESET);
  };

  const activeLabel =
    themeState.type === "preset"
      ? THEME_PRESETS[themeState.value].label
      : isZh
        ? "自定义"
        : "Custom";

  const pickerLight = HEX_COLOR_RE.test(lightInput) ? expandHex(lightInput) : "#6A35FF";
  const pickerDark = HEX_COLOR_RE.test(darkInput) ? expandHex(darkInput) : pickerLight;

  return (
    <div ref={containerRef} className="relative flex w-full flex-col gap-1.5">
      <div className="flex items-center justify-between text-[11px] leading-[14px]">
        <span className="text-[var(--ff-subtle)] select-none">{isZh ? "主题色" : "Accent"}</span>
        <span className="pp-tabular-nums font-mono text-[11px] text-[var(--ff-muted)]">
          {activeLabel}
        </span>
      </div>

      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-2">
          {THEME_PRESET_ORDER.map((preset) => {
            const config = THEME_PRESETS[preset];
            const isSelected = themeState.type === "preset" && themeState.value === preset;
            const tooltip =
              config.light === config.dark
                ? `${config.label} (${config.light})`
                : `${config.label} (Light ${config.light} / Dark ${config.dark})`;

            return (
              <button
                key={preset}
                type="button"
                title={tooltip}
                aria-label={tooltip}
                aria-pressed={isSelected}
                onClick={() => handleSelectPreset(preset)}
                className={`relative flex size-4 cursor-pointer items-center justify-center rounded-[1px] transition-transform duration-140 ease-[cubic-bezier(0.23,1,0.32,1)] hover:scale-110 ${
                  isSelected
                    ? "ring-1 ring-[var(--ff-fg)] ring-offset-2 ring-offset-[var(--ff-tray)]"
                    : "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]"
                }`}
                style={{ backgroundColor: resolveThemeCss(preset) }}
              >
                {isSelected && (
                  <CheckIcon className="size-2.5 stroke-[2.5] text-white drop-shadow-xs" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          title={isZh ? "自定义主题色" : "Custom accent color"}
          aria-label={isZh ? "自定义主题色" : "Custom accent color"}
          aria-expanded={open}
          onClick={handleToggleOpen}
          className={`ff-btn ff-btn-ghost size-6 p-0 ${
            themeState.type === "custom" || open ? "text-primary" : ""
          }`}
        >
          <span aria-hidden="true" className="ff-btn-bg" />
          <PaletteIcon className="size-3.5" />
        </button>
      </div>

      {open && (
        <div className="absolute right-0 bottom-full left-0 z-50 mb-2 rounded-[2px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] p-3 shadow-[var(--ff-shadow-card)]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.04em] text-[var(--ff-fg)] uppercase">
              {isZh ? "自定义主题色" : "Custom Accent"}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="ff-btn ff-btn-ghost h-6 px-1.5 text-[11px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <RotateCcwIcon className="size-3" />
              <span>{isZh ? "重置" : "Reset"}</span>
            </button>
          </div>

          <label className="mb-3 flex cursor-pointer items-center justify-between gap-2 rounded-[1px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2.5 py-1.5 text-[11px] text-normal">
            <span>{isZh ? "分别设置 Light / Dark" : "Separate Light / Dark"}</span>
            <input
              type="checkbox"
              checked={dualMode}
              onChange={handleToggleDualMode}
              className="size-3.5 cursor-pointer accent-primary"
            />
          </label>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {dualMode && <SunIcon className="size-3.5 shrink-0 text-assist" />}
              <input
                type="color"
                aria-label={dualMode ? "Light accent color picker" : "Accent color picker"}
                value={pickerLight}
                onChange={(e) => handleCustomColorChange("light", e.target.value)}
                className="size-7 shrink-0 cursor-pointer rounded-[1px] border border-[var(--ff-hairline)] bg-transparent p-0.5"
              />
              <input
                type="text"
                aria-label={dualMode ? "Light accent hex" : "Accent hex"}
                value={lightInput}
                onChange={(e) => handleCustomColorChange("light", e.target.value)}
                placeholder="#6A35FF"
                className="pp-tabular-nums h-7 min-w-0 flex-1 rounded-[1px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 font-mono text-xs text-[var(--ff-fg)] outline-none focus:border-primary"
              />
            </div>

            {dualMode && (
              <div className="flex items-center gap-2">
                <MoonIcon className="size-3.5 shrink-0 text-assist" />
                <input
                  type="color"
                  aria-label="Dark accent color picker"
                  value={pickerDark}
                  onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                  className="size-7 shrink-0 cursor-pointer rounded-[1px] border border-[var(--ff-hairline)] bg-transparent p-0.5"
                />
                <input
                  type="text"
                  aria-label="Dark accent hex"
                  value={darkInput}
                  onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                  placeholder="#40E252"
                  className="pp-tabular-nums h-7 min-w-0 flex-1 rounded-[1px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 font-mono text-xs text-[var(--ff-fg)] outline-none focus:border-primary"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
