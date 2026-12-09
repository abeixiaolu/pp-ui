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
  Toaster,
  createToastManager,
  enUS,
  zhCN,
} from "@palmpay/ui";
import {
  DEFAULT_STORED_THEME,
  commitStoredTheme,
  getCurrentStoredTheme,
  useDocTheme,
  type StoredTheme,
} from "@/lib/theme-store";
import {
  DEFAULT_DOCS_FONT_STATE,
  commitDocsFontState,
  getCurrentDocsFontState,
  useStoredDocsFontState,
  type DocsFontState,
} from "@/lib/docs-font";

export type AppearanceMode = "system" | "light" | "dark";
export type ShapePreset = "sharp" | "default" | "rounded" | "pill";

export interface DocsSettingsState {
  appearance: AppearanceMode;
  shape: ShapePreset;
}

export const DEFAULT_DOCS_SETTINGS: DocsSettingsState = {
  appearance: "system",
  shape: "default",
};

const STORAGE_KEY = "palm-ui-docs-settings";
const SETTINGS_EVENT = "palm-ui-docs-settings-change";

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

interface DocsSettingsContextValue {
  locale: "zh" | "en";
  settings: DocsSettingsState;
  setAppearance: (mode: AppearanceMode, viaShortcut?: boolean) => void;
  setShape: (shape: ShapePreset, viaShortcut?: boolean) => void;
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
    memorySettingsSnapshot = serialized;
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
  const [toastManager] = useState(() => createToastManager());

  const activeToastIdRef = useRef<string | null>(null);
  const activeUndoRef = useRef<(() => void) | null>(null);
  const toastIdRef = useRef(0);

  const { themeState } = useDocTheme();
  const fontState = useStoredDocsFontState();
  const copy = TOAST_LABELS[locale];

  useEffect(() => {
    applySettingsToRoot(settings);
  }, [settings]);

  useEffect(() => {
    if (settings.appearance !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyAppearanceToRoot("system");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [settings.appearance]);

  const dismissToast = useCallback(() => {
    if (activeToastIdRef.current !== null) {
      const currentId = activeToastIdRef.current;
      activeToastIdRef.current = null;
      activeUndoRef.current = null;
      toastManager.close(currentId);
    }
  }, [toastManager]);

  const showToast = useCallback(
    (keyOrOptions: string | ToastOptions, label?: string) => {
      const options: ToastOptions =
        typeof keyOrOptions === "string"
          ? {
              key: label !== undefined ? keyOrOptions || undefined : undefined,
              label: label ?? keyOrOptions,
            }
          : keyOrOptions;

      if (activeToastIdRef.current !== null) {
        toastManager.close(activeToastIdRef.current);
        activeToastIdRef.current = null;
        activeUndoRef.current = null;
      }

      const tone = options.tone ?? "default";
      const timeout = options.durationMs ?? (options.action ? 5200 : 1800);
      const id = `docs-toast-${++toastIdRef.current}`;
      const rawAction = options.action;

      activeToastIdRef.current = id;
      activeUndoRef.current = rawAction ? rawAction.onClick : null;

      toastManager.add({
        id,
        title: options.label,
        type: tone,
        timeout,
        onClose: () => {
          if (activeToastIdRef.current === id) {
            activeToastIdRef.current = null;
            activeUndoRef.current = null;
          }
        },
        data: {
          tone,
          action: rawAction
            ? {
                label: rawAction.label,
                onClick: () => {
                  dismissToast();
                  rawAction.onClick();
                },
              }
            : undefined,
          shortcut: rawAction ? "Mod+Z" : options.key,
        },
      });
    },
    [dismissToast, toastManager]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShortcutsOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        if (activeUndoRef.current && !isEditableTarget(e.target)) {
          e.preventDefault();
          const fn = activeUndoRef.current;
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
  }, [dismissToast, searchOpen]);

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
    const prevFont: DocsFontState = getCurrentDocsFontState();
    commitSettings(DEFAULT_DOCS_SETTINGS);
    commitStoredTheme(DEFAULT_STORED_THEME);
    commitDocsFontState(DEFAULT_DOCS_FONT_STATE);
    showToast({
      label: copy.resetDone,
      action: {
        label: copy.undo,
        onClick: () => {
          commitSettings(prevSettings);
          commitStoredTheme(prevTheme);
          commitDocsFontState(prevFont);
          showToast({ label: copy.restored, tone: "success", durationMs: 1800 });
        },
      },
    });
  }, [copy, showToast]);

  const fontModified =
    fontState.font !== DEFAULT_DOCS_FONT_STATE.font ||
    fontState.customFamily !== null ||
    fontState.customWeight !== null;

  const modifiedCount =
    (settings.appearance !== DEFAULT_DOCS_SETTINGS.appearance ? 1 : 0) +
    (settings.shape !== DEFAULT_DOCS_SETTINGS.shape ? 1 : 0) +
    (themeState.type !== "preset" || themeState.value !== DEFAULT_THEME_PRESET ? 1 : 0) +
    (fontModified ? 1 : 0);

  const isModified = modifiedCount > 0;

  const value = useMemo<DocsSettingsContextValue>(
    () => ({
      locale,
      settings,
      setAppearance,
      setShape,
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
      <ConfigProvider locale={locale === "en" ? enUS : zhCN}>
        <Toaster toastManager={toastManager} position="bottom-center" limit={1}>
          {children}
        </Toaster>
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
