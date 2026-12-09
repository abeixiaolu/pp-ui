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
import { RotateCcw } from "lucide-react";
import {
  DEFAULT_STORED_THEME,
  commitStoredTheme,
  getCurrentStoredTheme,
  useDocTheme,
  type StoredTheme,
} from "@/lib/theme-store";
import { formatModKey, useIsMac } from "@/lib/platform";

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

// Optimistic in-memory fallback so updates remain instant even if localStorage is blocked
let memorySettingsSnapshot: string | null = null;

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  key?: string;
  label: string;
  tone?: "default" | "success" | "error";
  action?: ToastAction;
  durationMs?: number;
}

interface ActiveToast extends ToastOptions {
  id: number;
}

interface DocsSettingsContextValue {
  locale: "zh" | "en";
  settings: DocsSettingsState;
  setAppearance: (mode: AppearanceMode, viaShortcut?: boolean) => void;
  setShape: (shape: ShapePreset, viaShortcut?: boolean) => void;
  setDensity: (density: ComponentDensity, viaShortcut?: boolean) => void;
  setSurfaceStyle: (style: SurfaceStyle, viaShortcut?: boolean) => void;
  resetAll: () => void;
  isModified: boolean;
  modifiedCount: number;
  leftRailOpen: boolean;
  setLeftRailOpen: (open: boolean) => void;
  toggleLeftRail: (viaShortcut?: boolean) => void;
  rightRailOpen: boolean;
  setRightRailOpen: (open: boolean) => void;
  toggleRightRail: (viaShortcut?: boolean) => void;
  isFocusMode: boolean;
  toggleFocusMode: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  showToast: (keyOrOptions: string | ToastOptions, label?: string) => void;
  dismissToast: () => void;
}

const DocsSettingsContext = createContext<DocsSettingsContextValue | null>(null);

const TOAST_LABELS = {
  zh: {
    theme: { system: "跟随系统", light: "浅色模式", dark: "深色模式" },
    shape: { sharp: "直角", default: "标准圆角", rounded: "圆润圆角", pill: "胶囊圆角" },
    density: { default: "标准尺寸", compact: "紧凑尺寸" },
    style: { fluid: "悬浮风格", flat: "平面风格", bordered: "描边风格" },
    leftExpanded: "已展开左侧导航",
    leftCollapsed: "已收起左侧导航",
    rightExpanded: "已展开右侧设置",
    rightCollapsed: "已收起右侧设置",
    focusEntered: "已进入专注阅读模式",
    focusExited: "已退出专注阅读模式",
    resetDone: "已重置全部自定义设置",
    restored: "已恢复之前的设置",
    undo: "撤销",
  },
  en: {
    theme: { system: "System theme", light: "Light theme", dark: "Dark theme" },
    shape: {
      sharp: "Sharp radius",
      default: "Default radius",
      rounded: "Rounded",
      pill: "Pill radius",
    },
    density: { default: "Default size", compact: "Compact size" },
    style: { fluid: "Fluid surface", flat: "Flat surface", bordered: "Bordered surface" },
    leftExpanded: "Sidebar expanded",
    leftCollapsed: "Sidebar collapsed",
    rightExpanded: "Settings panel expanded",
    rightCollapsed: "Settings panel collapsed",
    focusEntered: "Entered focus reading mode",
    focusExited: "Exited focus reading mode",
    resetDone: "Reset all settings to defaults",
    restored: "Restored previous settings",
    undo: "Undo",
  },
} as const;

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
      memorySettingsSnapshot = event.newValue;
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
  if (memorySettingsSnapshot !== null) {
    return memorySettingsSnapshot;
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memorySettingsSnapshot;
  }
}

function getServerSettingsSnapshot(): string | null {
  return null;
}

function commitSettings(next: DocsSettingsState) {
  const serialized = JSON.stringify(next);
  memorySettingsSnapshot = serialized;
  applySettingsToRoot(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // storage unavailable; in-memory snapshot keeps UI optimistic
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT" ||
    el.isContentEditable
  );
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

  const [leftRailOpen, setLeftRailOpen] = useState(true);
  const [rightRailOpen, setRightRailOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toast, setToast] = useState<ActiveToast | null>(null);

  const toastElRef = useRef<HTMLOutputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);
  const toastRemainingRef = useRef<number>(1800);
  const toastStartRef = useRef<number>(0);

  const { themeState } = useDocTheme();
  const isMac = useIsMac();
  const copy = TOAST_LABELS[locale];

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

  const clearToastTimer = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const dismissToast = useCallback(() => {
    clearToastTimer();
    setToast(null);
  }, [clearToastTimer]);

  const scheduleToastDismiss = useCallback(
    (ms: number) => {
      clearToastTimer();
      toastRemainingRef.current = ms;
      toastStartRef.current = Date.now();
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, ms);
    },
    [clearToastTimer]
  );

  const showToast = useCallback(
    (keyOrOptions: string | ToastOptions, label?: string) => {
      const options: ToastOptions =
        typeof keyOrOptions === "string"
          ? { key: keyOrOptions || undefined, label: label ?? "" }
          : keyOrOptions;
      const id = ++toastIdRef.current;
      const duration = options.durationMs ?? (options.action ? 5200 : 1800);
      setToast({ ...options, id });
      scheduleToastDismiss(duration);
    },
    [scheduleToastDismiss]
  );

  useEffect(() => {
    return () => clearToastTimer();
  }, [clearToastTimer]);

  // Pause auto-dismiss while hovering over toast so users never miss an Undo button
  useEffect(() => {
    const el = toastElRef.current;
    if (!toast || !el) return;
    let paused = false;

    const onEnter = () => {
      paused = true;
      const elapsed = Date.now() - toastStartRef.current;
      toastRemainingRef.current = Math.max(800, toastRemainingRef.current - elapsed);
      clearToastTimer();
    };
    const onLeave = () => {
      if (!paused) return;
      paused = false;
      scheduleToastDismiss(toastRemainingRef.current);
    };

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [clearToastTimer, scheduleToastDismiss, toast]);

  // Global keyboard shortcuts: ⌘K / Ctrl+K, "/" for search, "?" for shortcuts overlay, ⌘Z for active undo toast
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShortcutsOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        if (toast?.action && !isEditableTarget(e.target)) {
          e.preventDefault();
          const fn = toast.action.onClick;
          dismissToast();
          fn();
          return;
        }
      }

      if (e.metaKey || e.ctrlKey || e.altKey || isEditableTarget(e.target)) {
        return;
      }

      if (e.key === "/" && !searchOpen) {
        e.preventDefault();
        setShortcutsOpen(false);
        setSearchOpen(true);
      } else if (e.key === "?" && !searchOpen) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissToast, searchOpen, toast]);

  const setAppearance = useCallback(
    (appearance: AppearanceMode, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, appearance });
      if (viaShortcut) {
        showToast("T", copy.theme[appearance]);
      }
    },
    [copy, showToast]
  );

  const setShape = useCallback(
    (shape: ShapePreset, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, shape });
      if (viaShortcut) {
        showToast("R", copy.shape[shape]);
      }
    },
    [copy, showToast]
  );

  const setDensity = useCallback(
    (density: ComponentDensity, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, density });
      if (viaShortcut) {
        showToast("S", copy.density[density]);
      }
    },
    [copy, showToast]
  );

  const setSurfaceStyle = useCallback(
    (surfaceStyle: SurfaceStyle, viaShortcut = false) => {
      const current = parseStoredSettings(getSettingsSnapshot());
      commitSettings({ ...current, surfaceStyle });
      if (viaShortcut) {
        showToast("V", copy.style[surfaceStyle]);
      }
    },
    [copy, showToast]
  );

  const toggleLeftRail = useCallback(
    (viaShortcut = false) => {
      setLeftRailOpen((prev) => {
        const next = !prev;
        if (viaShortcut) {
          showToast("[", next ? copy.leftExpanded : copy.leftCollapsed);
        }
        return next;
      });
    },
    [copy, showToast]
  );

  const toggleRightRail = useCallback(
    (viaShortcut = false) => {
      setRightRailOpen((prev) => {
        const next = !prev;
        if (viaShortcut) {
          showToast("]", next ? copy.rightExpanded : copy.rightCollapsed);
        }
        return next;
      });
    },
    [copy, showToast]
  );

  const isFocusMode = !leftRailOpen && !rightRailOpen;

  const toggleFocusMode = useCallback(() => {
    const prevLeft = leftRailOpen;
    const prevRight = rightRailOpen;
    const entering = prevLeft || prevRight;
    setLeftRailOpen(!entering);
    setRightRailOpen(!entering);
    showToast({
      label: entering ? copy.focusEntered : copy.focusExited,
      action: {
        label: copy.undo,
        onClick: () => {
          setLeftRailOpen(prevLeft);
          setRightRailOpen(prevRight);
        },
      },
    });
  }, [copy, leftRailOpen, rightRailOpen, showToast]);

  const resetAll = useCallback(() => {
    const prevSettings: DocsSettingsState = parseStoredSettings(getSettingsSnapshot());
    const prevTheme: StoredTheme = getCurrentStoredTheme();
    commitSettings(DEFAULT_DOCS_SETTINGS);
    commitStoredTheme(DEFAULT_STORED_THEME);
    showToast({
      label: copy.resetDone,
      action: {
        label: copy.undo,
        onClick: () => {
          commitSettings(prevSettings);
          commitStoredTheme(prevTheme);
          showToast({ label: copy.restored, tone: "success", durationMs: 1800 });
        },
      },
    });
  }, [copy, showToast]);

  const modifiedCount =
    (settings.appearance !== DEFAULT_DOCS_SETTINGS.appearance ? 1 : 0) +
    (settings.shape !== DEFAULT_DOCS_SETTINGS.shape ? 1 : 0) +
    (settings.density !== DEFAULT_DOCS_SETTINGS.density ? 1 : 0) +
    (settings.surfaceStyle !== DEFAULT_DOCS_SETTINGS.surfaceStyle ? 1 : 0) +
    (themeState.type !== "preset" || themeState.value !== DEFAULT_THEME_PRESET ? 1 : 0);

  const isModified = modifiedCount > 0;

  const value = useMemo<DocsSettingsContextValue>(
    () => ({
      locale,
      settings,
      setAppearance,
      setShape,
      setDensity,
      setSurfaceStyle,
      resetAll,
      isModified,
      modifiedCount,
      leftRailOpen,
      setLeftRailOpen,
      toggleLeftRail,
      rightRailOpen,
      setRightRailOpen,
      toggleRightRail,
      isFocusMode,
      toggleFocusMode,
      searchOpen,
      setSearchOpen,
      shortcutsOpen,
      setShortcutsOpen,
      showToast,
      dismissToast,
    }),
    [
      locale,
      settings,
      setAppearance,
      setShape,
      setDensity,
      setSurfaceStyle,
      resetAll,
      isModified,
      modifiedCount,
      leftRailOpen,
      toggleLeftRail,
      rightRailOpen,
      toggleRightRail,
      isFocusMode,
      toggleFocusMode,
      searchOpen,
      shortcutsOpen,
      showToast,
      dismissToast,
    ]
  );

  return (
    <DocsSettingsContext.Provider value={value}>
      <ConfigProvider density={settings.density} locale={locale === "en" ? enUS : zhCN}>
        {children}
        {toast && (
          <output
            ref={toastElRef}
            key={toast.id}
            aria-live="polite"
            className={`ff-toast fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-[var(--ff-radius)] border bg-[var(--ff-surface-2)] px-3 py-1.5 text-[12px] text-[var(--ff-fg)] shadow-[var(--ff-shadow-popover)] ${
              toast.tone === "error"
                ? "border-error/45"
                : toast.tone === "success"
                  ? "border-primary/35"
                  : "border-[var(--ff-hairline-strong)]"
            }`}
          >
            {toast.key && (
              <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[3px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1 font-mono text-[10px] text-[var(--ff-muted)]">
                {toast.key}
              </kbd>
            )}
            <span className={toast.tone === "error" ? "text-error" : undefined}>{toast.label}</span>
            {toast.action && (
              <>
                <span aria-hidden="true" className="h-3 w-px bg-[var(--ff-hairline)]" />
                <button
                  type="button"
                  onClick={() => {
                    const fn = toast.action?.onClick;
                    dismissToast();
                    fn?.();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[min(var(--ff-radius),4px)] px-1.5 py-0.5 text-[11.5px] font-medium text-primary transition-colors duration-75 hover:bg-[var(--ff-hover)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                >
                  <RotateCcw className="size-3" />
                  <span>{toast.action.label}</span>
                  <kbd className="ml-0.5 hidden font-mono text-[9.5px] text-[var(--ff-subtle)] sm:inline">
                    {formatModKey(isMac, "Z")}
                  </kbd>
                </button>
              </>
            )}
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
