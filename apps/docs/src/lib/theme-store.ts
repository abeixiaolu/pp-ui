"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_THEME_PRESET,
  isThemePreset,
  resolveThemeCss,
  type ThemePreset,
} from "@palmpay/ui";

const STORAGE_KEY = "palm-ui-theme";
const THEME_EVENT = "palm-ui-theme-change";
export const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export type StoredTheme =
  | { type: "preset"; value: ThemePreset }
  | { type: "custom"; light: string; dark: string; dual: boolean };

export const DEFAULT_STORED_THEME: StoredTheme = {
  type: "preset",
  value: DEFAULT_THEME_PRESET,
};

// Optimistic in-memory fallback so updates apply instantly even if localStorage is blocked.
let memoryThemeSnapshot: string | null = null;

export function expandHex(hex: string): string {
  if (hex.length === 4) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`.toUpperCase();
  }
  return hex.toUpperCase();
}

export function applyThemeToRoot(state: StoredTheme) {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  if (state.type === "preset") {
    root.setAttribute("data-pp-theme", state.value);
    root.style.removeProperty("--pp-accent");
    root.style.removeProperty("--pp-accent-surface");
    return;
  }

  root.removeAttribute("data-pp-theme");
  const cssValue = state.dual
    ? resolveThemeCss({ light: state.light, dark: state.dark })
    : resolveThemeCss(state.light);
  root.style.setProperty("--pp-accent", cssValue);
  root.style.setProperty("--pp-accent-surface", "initial");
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
      memoryThemeSnapshot = event.newValue;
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
  if (memoryThemeSnapshot !== null) {
    return memoryThemeSnapshot;
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memoryThemeSnapshot;
  }
}

function getServerThemeSnapshot(): string | null {
  return null;
}

export function getCurrentStoredTheme(): StoredTheme {
  return parseStoredTheme(getThemeSnapshot()) ?? DEFAULT_STORED_THEME;
}

export function commitStoredTheme(next: StoredTheme) {
  const serialized = JSON.stringify(next);
  memoryThemeSnapshot = serialized;
  applyThemeToRoot(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // localStorage unavailable; in-memory snapshot keeps UI optimistic
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(THEME_EVENT));
  }
}

export function useDocTheme() {
  const rawStored = useSyncExternalStore(
    subscribeThemeStorage,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const themeState = useMemo<StoredTheme>(
    () => parseStoredTheme(rawStored) ?? DEFAULT_STORED_THEME,
    [rawStored]
  );

  useEffect(() => {
    applyThemeToRoot(themeState);
  }, [themeState]);

  return {
    themeState,
    commitTheme: commitStoredTheme,
  };
}
