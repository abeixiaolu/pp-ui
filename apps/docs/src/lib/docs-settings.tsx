import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  ConfigProvider,
  DEFAULT_THEME_PRESET,
  enUS,
  zhCN,
  type ComponentDensity,
} from "@palmpay/ui";
import { DEFAULT_STORED_THEME, commitStoredTheme, useDocTheme } from "@/lib/theme-store";

export type AppearanceMode = "system" | "light" | "dark";
export type ShapePreset = "sharp" | "default" | "rounded" | "pill";
export type SurfaceStyle = "fluid" | "flat" | "bordered";

export interface DocsSettingsState {
  appearance: AppearanceMode;
  shape: ShapePreset;
  density: ComponentDensity;
  surfaceStyle: SurfaceStyle;
}

export const DEFAULT_DOCS_SETTINGS: DocsSettingsState = {
  appearance: "system",
  shape: "default",
  density: "default",
  surfaceStyle: "fluid",
};

const STORAGE_KEY = "palm-ui-docs-settings";
const SETTINGS_EVENT = "palm-ui-docs-settings-change";

interface ShortcutToast {
  key: string;
  label: string;
}

interface DocsSettingsContextValue {
  settings: DocsSettingsState;
  setAppearance: (mode: AppearanceMode, viaShortcut?: boolean) => void;
  setShape: (shape: ShapePreset, viaShortcut?: boolean) => void;
  setDensity: (density: ComponentDensity, viaShortcut?: boolean) => void;
  setSurfaceStyle: (style: SurfaceStyle, viaShortcut?: boolean) => void;
  resetAll: () => void;
  isModified: boolean;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  showToast: (key: string, label: string) => void;
}

const DocsSettingsContext = createContext<DocsSettingsContextValue | null>(null);

function applyAppearanceToRoot(mode: AppearanceMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const resolved =
    mode === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : mode;

  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
}

function applySettingsToRoot(settings: DocsSettingsState) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  applyAppearanceToRoot(settings.appearance);
  root.setAttribute("data-pp-shape", settings.shape);
  root.setAttribute("data-ff-style", settings.surfaceStyle);
}

function parseStoredSettings(raw: string | null): DocsSettingsState {
  if (!raw) return DEFAULT_DOCS_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<DocsSettingsState>;
    return {
      appearance:
        parsed.appearance === "light" ||
        parsed.appearance === "dark" ||
        parsed.appearance === "system"
          ? parsed.appearance
          : DEFAULT_DOCS_SETTINGS.appearance,
      shape:
        parsed.shape === "sharp" ||
        parsed.shape === "default" ||
        parsed.shape === "rounded" ||
        parsed.shape === "pill"
          ? parsed.shape
          : DEFAULT_DOCS_SETTINGS.shape,
      density:
        parsed.density === "compact" || parsed.density === "default"
          ? parsed.density
          : DEFAULT_DOCS_SETTINGS.density,
      surfaceStyle:
        parsed.surfaceStyle === "fluid" ||
        parsed.surfaceStyle === "flat" ||
        parsed.surfaceStyle === "bordered"
          ? parsed.surfaceStyle
          : DEFAULT_DOCS_SETTINGS.surfaceStyle,
    };
  } catch {
    return DEFAULT_DOCS_SETTINGS;
  }
}

function subscribeSettingsStorage(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SETTINGS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SETTINGS_EVENT, callback);
  };
}

function getSettingsSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSettingsSnapshot(): string | null {
  return null;
}

function commitSettings(next: DocsSettingsState) {
  applySettingsToRoot(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  } catch {
    // storage unavailable
  }
}

export function DocsSettingsProvider({
  locale = "zh",
  children,
}: {
  locale?: "zh" | "en";
  children: ReactNode;
}) {
  const rawStored = useSyncExternalStore(
    subscribeSettingsStorage,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );
  const settings = useMemo(() => parseStoredSettings(rawStored), [rawStored]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ShortcutToast | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const { themeState } = useDocTheme();

  useEffect(() => {
    applySettingsToRoot(settings);
  }, [settings]);

  // Watch OS color-scheme changes when appearance === "system"
  useEffect(() => {
    if (settings.appearance !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyAppearanceToRoot("system");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [settings.appearance]);

  // Global ⌘K / Ctrl+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = useCallback((key: string, label: string) => {
    setToast({ key, label });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1500);
  }, []);

  const setAppearance = useCallback(
    (appearance: AppearanceMode, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, appearance });
      if (viaShortcut) {
        showToast("T", `Theme: ${appearance}`);
      }
    },
    [showToast]
  );

  const setShape = useCallback(
    (shape: ShapePreset, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, shape });
      if (viaShortcut) {
        showToast("R", `Shape: ${shape}`);
      }
    },
    [showToast]
  );

  const setDensity = useCallback(
    (density: ComponentDensity, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, density });
      if (viaShortcut) {
        showToast("S", `Size: ${density}`);
      }
    },
    [showToast]
  );

  const setSurfaceStyle = useCallback(
    (surfaceStyle: SurfaceStyle, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, surfaceStyle });
      if (viaShortcut) {
        showToast("V", `Style: ${surfaceStyle}`);
      }
    },
    [showToast]
  );

  const resetAll = useCallback(() => {
    commitSettings(DEFAULT_DOCS_SETTINGS);
    commitStoredTheme(DEFAULT_STORED_THEME);
  }, []);

  const isModified =
    settings.appearance !== DEFAULT_DOCS_SETTINGS.appearance ||
    settings.shape !== DEFAULT_DOCS_SETTINGS.shape ||
    settings.density !== DEFAULT_DOCS_SETTINGS.density ||
    settings.surfaceStyle !== DEFAULT_DOCS_SETTINGS.surfaceStyle ||
    themeState.type !== "preset" ||
    themeState.value !== DEFAULT_THEME_PRESET;

  const value = useMemo<DocsSettingsContextValue>(
    () => ({
      settings,
      setAppearance,
      setShape,
      setDensity,
      setSurfaceStyle,
      resetAll,
      isModified,
      searchOpen,
      setSearchOpen,
      showToast,
    }),
    [
      settings,
      setAppearance,
      setShape,
      setDensity,
      setSurfaceStyle,
      resetAll,
      isModified,
      searchOpen,
      showToast,
    ]
  );

  return (
    <DocsSettingsContext.Provider value={value}>
      <ConfigProvider density={settings.density} locale={locale === "en" ? enUS : zhCN}>
        {children}
        {toast && (
          <output
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-[var(--ff-radius)] border border-[var(--ff-hairline-strong)] bg-[var(--ff-surface-2)] px-3 py-1.5 text-[12px] text-[var(--ff-fg)] shadow-[var(--ff-shadow-card)]"
          >
            <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[1px] bg-[var(--ff-hover)] px-1 font-mono text-[10px] text-[var(--ff-muted)]">
              {toast.key}
            </kbd>
            <span>{toast.label}</span>
          </output>
        )}
      </ConfigProvider>
    </DocsSettingsContext.Provider>
  );
}

export function useDocsSettings(): DocsSettingsContextValue {
  const ctx = useContext(DocsSettingsContext);
  if (!ctx) {
    throw new Error("useDocsSettings must be used within DocsSettingsProvider");
  }
  return ctx;
}
