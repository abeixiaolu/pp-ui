"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  DEFAULT_THEME_PRESET,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  isThemePreset,
  resolveThemeCss,
  type ThemePreset,
} from "@palmpay/ui";
import { Check, Moon, Palette, RotateCcw, Sun } from "lucide-react";

const STORAGE_KEY = "palm-ui-theme";
const THEME_EVENT = "palm-ui-theme-change";
const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

type StoredTheme =
  | { type: "preset"; value: ThemePreset }
  | { type: "custom"; light: string; dark: string; dual: boolean };

const DEFAULT_STORED_THEME: StoredTheme = {
  type: "preset",
  value: DEFAULT_THEME_PRESET,
};

function expandHex(hex: string): string {
  if (hex.length === 4) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`.toUpperCase();
  }
  return hex.toUpperCase();
}

function applyThemeToRoot(state: StoredTheme) {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  if (state.type === "preset") {
    root.setAttribute("data-pp-theme", state.value);
    root.style.removeProperty("--pp-accent");
    return;
  }

  root.removeAttribute("data-pp-theme");
  const cssValue = state.dual
    ? resolveThemeCss({ light: state.light, dark: state.dark })
    : resolveThemeCss(state.light);
  root.style.setProperty("--pp-accent", cssValue);
}

function parseStoredTheme(raw: string | null): StoredTheme | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    const candidate = parsed as Record<string, unknown>;
    if (candidate.type === "preset" && isThemePreset(candidate.value)) {
      return { type: "preset", value: candidate.value };
    }
    if (
      candidate.type === "custom" &&
      typeof candidate.light === "string" &&
      typeof candidate.dark === "string" &&
      HEX_COLOR_RE.test(candidate.light) &&
      HEX_COLOR_RE.test(candidate.dark)
    ) {
      return {
        type: "custom",
        light: expandHex(candidate.light),
        dark: expandHex(candidate.dark),
        dual: Boolean(candidate.dual),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function subscribeThemeStorage(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerThemeSnapshot(): string | null {
  return null;
}

function writeStoredTheme(next: StoredTheme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(THEME_EVENT));
  } catch {
    // localStorage unavailable
  }
}

export function ThemeSwitcher({ locale = "zh" }: { locale?: "zh" | "en" }) {
  const isZh = locale === "zh";
  const rawStored = useSyncExternalStore(
    subscribeThemeStorage,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const themeState = useMemo<StoredTheme>(
    () => parseStoredTheme(rawStored) ?? DEFAULT_STORED_THEME,
    [rawStored]
  );

  const [open, setOpen] = useState(false);
  const [dualMode, setDualMode] = useState(false);
  const [lightInput, setLightInput] = useState("#6A35FF");
  const [darkInput, setDarkInput] = useState("#8B5CF6");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyThemeToRoot(themeState);
  }, [themeState]);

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

  const commitTheme = (next: StoredTheme) => {
    applyThemeToRoot(next);
    writeStoredTheme(next);
  };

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
    <div ref={containerRef} className="relative w-full border-t border-edge-disable pt-3">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-normal">{isZh ? "主题色" : "Accent"}</span>
        <span className="font-mono text-[11px] text-assist">{activeLabel}</span>
      </div>

      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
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
                className={`relative flex size-6 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                  isSelected
                    ? "border-main ring-2 ring-primary/40 ring-offset-1 ring-offset-container"
                    : "border-black/10 dark:border-white/15"
                }`}
                style={{ backgroundColor: resolveThemeCss(preset) }}
              >
                {isSelected && <Check className="size-3 stroke-[2.5] text-white drop-shadow-xs" />}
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
          className={`inline-flex size-6 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            themeState.type === "custom" || open
              ? "border-primary bg-primary-bg text-primary"
              : "border-edge-normal bg-container text-assist hover:text-main"
          }`}
        >
          <Palette className="size-3.5" />
        </button>
      </div>

      {open && (
        <div className="absolute right-0 bottom-full left-0 z-50 mb-2 rounded-xl border border-edge-normal bg-elevated p-3 shadow-lg">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-main">
              {isZh ? "自定义主题色" : "Custom Accent"}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-assist transition-colors hover:bg-fill-hover hover:text-main"
            >
              <RotateCcw className="size-3" />
              <span>{isZh ? "重置" : "Reset"}</span>
            </button>
          </div>

          <label className="mb-3 flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-fill-normal px-2.5 py-1.5 text-[11px] text-normal">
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
              {dualMode && <Sun className="size-3.5 shrink-0 text-assist" />}
              <input
                type="color"
                aria-label={dualMode ? "Light accent color picker" : "Accent color picker"}
                value={pickerLight}
                onChange={(e) => handleCustomColorChange("light", e.target.value)}
                className="size-7 shrink-0 cursor-pointer rounded border border-edge-normal bg-transparent p-0.5"
              />
              <input
                type="text"
                aria-label={dualMode ? "Light accent hex" : "Accent hex"}
                value={lightInput}
                onChange={(e) => handleCustomColorChange("light", e.target.value)}
                placeholder="#6A35FF"
                className="h-7 min-w-0 flex-1 rounded-md border border-edge-normal bg-container px-2 font-mono text-xs text-main outline-none focus:border-primary"
              />
            </div>

            {dualMode && (
              <div className="flex items-center gap-2">
                <Moon className="size-3.5 shrink-0 text-assist" />
                <input
                  type="color"
                  aria-label="Dark accent color picker"
                  value={pickerDark}
                  onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                  className="size-7 shrink-0 cursor-pointer rounded border border-edge-normal bg-transparent p-0.5"
                />
                <input
                  type="text"
                  aria-label="Dark accent hex"
                  value={darkInput}
                  onChange={(e) => handleCustomColorChange("dark", e.target.value)}
                  placeholder="#40E252"
                  className="h-7 min-w-0 flex-1 rounded-md border border-edge-normal bg-container px-2 font-mono text-xs text-main outline-none focus:border-primary"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
