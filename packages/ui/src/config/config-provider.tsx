"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import { MotionConfig } from "../lib/motion";
import { IconProvider, type IconSlotMap } from "./icon-context";
import { zhCN, type Locale } from "./locales";
import { DEFAULT_THEME_PRESET, isThemePreset, resolveThemeCss, type ThemeColor } from "./theme";

export type ComponentShape = "default" | "sharp" | "pill";

export interface ConfigContextValue {
  /** Corner radius preset applied across components. */
  shape: ComponentShape;
  /** Locale dictionary used by built-in component copy and aria-labels. */
  locale: Locale;
  /** Active brand accent theme (preset name, single CSS color, or light/dark pair). */
  theme: ThemeColor;
}

const ConfigContext = createContext<ConfigContextValue>({
  shape: "default",
  locale: zhCN,
  theme: DEFAULT_THEME_PRESET,
});

export interface ConfigProviderProps {
  /** Corner radius preset applied globally or to the scoped container. */
  shape?: ComponentShape;
  /** Partial icon overrides merged onto the inherited icon set. */
  icons?: Partial<IconSlotMap>;
  locale?: Locale;
  /** Brand accent theme preset, custom single color, or `{ light, dark }` pair. */
  theme?: ThemeColor;
  /** When true, applies `theme` and `shape` only to a local wrapper element instead of `document.documentElement`. */
  scoped?: boolean;
  /** Optional className applied to the wrapper element when `scoped` is true. */
  className?: string;
  children: ReactNode;
}

export function ConfigProvider({
  shape,
  icons,
  locale,
  theme,
  scoped = false,
  className,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);

  const hasTheme = theme !== undefined;
  const hasShape = shape !== undefined;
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
      shape: shape ?? parent.shape,
      locale: locale ?? parent.locale,
      theme: normalizedTheme,
    }),
    [shape, locale, normalizedTheme, parent.shape, parent.locale]
  );

  useEffect(() => {
    if (!hasTheme || scoped || typeof document === "undefined") {
      return;
    }

    const root = document.documentElement;
    const prevAttr = root.getAttribute("data-pp-theme");
    const prevBrand = root.style.getPropertyValue("--primary");

    if (presetName) {
      root.setAttribute("data-pp-theme", presetName);
      root.style.removeProperty("--primary");
    } else if (resolvedCss !== undefined) {
      root.removeAttribute("data-pp-theme");
      root.style.setProperty("--primary", resolvedCss);
    }

    return () => {
      if (prevAttr === null) {
        root.removeAttribute("data-pp-theme");
      } else {
        root.setAttribute("data-pp-theme", prevAttr);
      }

      if (prevBrand) {
        root.style.setProperty("--primary", prevBrand);
      } else {
        root.style.removeProperty("--primary");
      }
    };
  }, [hasTheme, scoped, presetName, resolvedCss]);

  useEffect(() => {
    if (!hasShape || scoped || typeof document === "undefined") {
      return;
    }

    const root = document.documentElement;
    const prevShape = root.getAttribute("data-pp-shape");

    if (shape === "default") {
      root.removeAttribute("data-pp-shape");
    } else {
      root.setAttribute("data-pp-shape", shape);
    }

    return () => {
      if (prevShape === null) {
        root.removeAttribute("data-pp-shape");
      } else {
        root.setAttribute("data-pp-shape", prevShape);
      }
    };
  }, [hasShape, scoped, shape]);

  // reducedMotion="user"：OS 开启减弱动效时自动关闭 transform/layout，保留 opacity 淡入淡出。
  const content = (
    <MotionConfig reducedMotion="user">
      {icons ? <IconProvider icons={icons}>{children}</IconProvider> : children}
    </MotionConfig>
  );

  if (scoped && (hasTheme || hasShape)) {
    const scopeStyle: CSSProperties = {};
    if (hasTheme && !presetName && resolvedCss !== undefined) {
      (scopeStyle as Record<string, string>)["--primary"] = resolvedCss;
    }

    return (
      <ConfigContext.Provider value={value}>
        <div
          data-pp-theme={presetName}
          data-pp-theme-scope={hasTheme ? "" : undefined}
          data-pp-shape={hasShape && shape !== "default" ? shape : undefined}
          style={Object.keys(scopeStyle).length > 0 ? scopeStyle : undefined}
          className={className}
        >
          {content}
        </div>
      </ConfigContext.Provider>
    );
  }

  return <ConfigContext.Provider value={value}>{content}</ConfigContext.Provider>;
}

export function useConfig(): ConfigContextValue {
  return useContext(ConfigContext);
}

export function useLocale(): Locale {
  return useContext(ConfigContext).locale;
}

export function useShape(): ComponentShape {
  return useContext(ConfigContext).shape;
}

export function useTheme(): ThemeColor {
  return useContext(ConfigContext).theme;
}
