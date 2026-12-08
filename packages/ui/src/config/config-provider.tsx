"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import { zhCN, type Locale } from "./locales";
import { DEFAULT_THEME_PRESET, isThemePreset, resolveThemeCss, type ThemeColor } from "./theme";

export type ComponentDensity = "default" | "compact";

export interface ConfigContextValue {
  /** Global density: "compact" maps default component sizes down one step (e.g. Button md → sm). */
  density: ComponentDensity;
  /** Locale dictionary used by built-in component copy and aria-labels. */
  locale: Locale;
  /** Active brand accent theme (preset name, single CSS color, or light/dark pair). */
  theme: ThemeColor;
}

const ConfigContext = createContext<ConfigContextValue>({
  density: "default",
  locale: zhCN,
  theme: DEFAULT_THEME_PRESET,
});

export interface ConfigProviderProps {
  density?: ComponentDensity;
  locale?: Locale;
  /** Brand accent theme preset, custom single color, or `{ light, dark }` pair. */
  theme?: ThemeColor;
  /** When true, applies `theme` only to a local wrapper element instead of `document.documentElement`. */
  scoped?: boolean;
  /** Optional className applied to the wrapper element when `scoped` is true. */
  className?: string;
  children: ReactNode;
}

export function ConfigProvider({
  density,
  locale,
  theme,
  scoped = false,
  className,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);

  const hasTheme = theme !== undefined;
  const presetName = hasTheme && isThemePreset(theme) ? theme : undefined;
  const resolvedCss = hasTheme && !presetName ? resolveThemeCss(theme) : undefined;
  const themeLight = hasTheme && typeof theme === "object" ? theme.light : undefined;
  const themeDark = hasTheme && typeof theme === "object" ? theme.dark : undefined;
  const themeString = hasTheme && typeof theme === "string" ? theme : undefined;

  const normalizedTheme = useMemo<ThemeColor>(() => {
    if (!hasTheme) {
      return parent.theme;
    }
    if (themeString !== undefined) {
      return themeString;
    }
    return { light: themeLight ?? "", dark: themeDark ?? "" };
  }, [hasTheme, parent.theme, themeString, themeLight, themeDark]);

  const value = useMemo<ConfigContextValue>(
    () => ({
      density: density ?? parent.density,
      locale: locale ?? parent.locale,
      theme: normalizedTheme,
    }),
    [density, locale, normalizedTheme, parent.density, parent.locale]
  );

  useEffect(() => {
    if (!hasTheme || scoped || typeof document === "undefined") {
      return;
    }

    const root = document.documentElement;
    const prevAttr = root.getAttribute("data-pp-theme");
    const prevAccent = root.style.getPropertyValue("--pp-accent");

    if (presetName) {
      root.setAttribute("data-pp-theme", presetName);
      root.style.removeProperty("--pp-accent");
    } else if (resolvedCss !== undefined) {
      root.removeAttribute("data-pp-theme");
      root.style.setProperty("--pp-accent", resolvedCss);
    }

    return () => {
      if (prevAttr === null) {
        root.removeAttribute("data-pp-theme");
      } else {
        root.setAttribute("data-pp-theme", prevAttr);
      }

      if (prevAccent) {
        root.style.setProperty("--pp-accent", prevAccent);
      } else {
        root.style.removeProperty("--pp-accent");
      }
    };
  }, [hasTheme, scoped, presetName, resolvedCss]);

  if (hasTheme && scoped) {
    const scopeStyle =
      !presetName && resolvedCss !== undefined
        ? ({ "--pp-accent": resolvedCss } as CSSProperties)
        : undefined;

    return (
      <ConfigContext.Provider value={value}>
        <div
          data-pp-theme={presetName}
          data-pp-theme-scope=""
          style={scopeStyle}
          className={className}
        >
          {children}
        </div>
      </ConfigContext.Provider>
    );
  }

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ConfigContextValue {
  return useContext(ConfigContext);
}

export function useLocale(): Locale {
  return useContext(ConfigContext).locale;
}

export function useDensity(): ComponentDensity {
  return useContext(ConfigContext).density;
}

export function useTheme(): ThemeColor {
  return useContext(ConfigContext).theme;
}
