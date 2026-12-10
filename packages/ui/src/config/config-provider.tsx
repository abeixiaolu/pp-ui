import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import { IconProvider, type IconSlotMap } from "./icon-context";
import { zhCN, type Locale } from "./locales";
import { DEFAULT_THEME_PRESET, isThemePreset, resolveThemeCss, type ThemeColor } from "./theme";

export type ComponentDensity = "default" | "compact";

export type ComponentShape = "default" | "sharp" | "pill";

export interface ConfigContextValue {
  /** Global density: "compact" maps default component sizes down one step (e.g. Button md → sm). */
  density: ComponentDensity;
  /** Corner radius preset applied across components. */
  shape: ComponentShape;
  /** Locale dictionary used by built-in component copy and aria-labels. */
  locale: Locale;
  /** Active brand accent theme (preset name, single CSS color, or light/dark pair). */
  theme: ThemeColor;
}

const ConfigContext = createContext<ConfigContextValue>({
  density: "default",
  shape: "default",
  locale: zhCN,
  theme: DEFAULT_THEME_PRESET,
});

export interface ConfigProviderProps {
  density?: ComponentDensity;
  /** Corner radius preset applied globally or to the scoped container. */
  shape?: ComponentShape;
  /** Partial icon overrides merged onto the inherited icon set. */
  icons?: Partial<IconSlotMap>;
  /** Default stroke width applied to outline icons across the app or scoped container. */
  iconStrokeWidth?: number | string;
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
  density,
  shape,
  icons,
  iconStrokeWidth,
  locale,
  theme,
  scoped = false,
  className,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);

  const hasTheme = theme !== undefined;
  const hasShape = shape !== undefined;
  const hasIconStrokeWidth = iconStrokeWidth !== undefined;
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
      shape: shape ?? parent.shape,
      locale: locale ?? parent.locale,
      theme: normalizedTheme,
    }),
    [density, shape, locale, normalizedTheme, parent.density, parent.shape, parent.locale]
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

  useEffect(() => {
    if (!hasIconStrokeWidth || scoped || typeof document === "undefined") {
      return;
    }

    const root = document.documentElement;
    const prevStroke = root.style.getPropertyValue("--pp-icon-stroke-width");
    root.style.setProperty("--pp-icon-stroke-width", String(iconStrokeWidth));

    return () => {
      if (prevStroke) {
        root.style.setProperty("--pp-icon-stroke-width", prevStroke);
      } else {
        root.style.removeProperty("--pp-icon-stroke-width");
      }
    };
  }, [hasIconStrokeWidth, scoped, iconStrokeWidth]);

  const content =
    icons || hasIconStrokeWidth ? (
      <IconProvider icons={icons} strokeWidth={iconStrokeWidth}>
        {children}
      </IconProvider>
    ) : (
      children
    );

  if (scoped && (hasTheme || hasShape || hasIconStrokeWidth)) {
    const scopeStyle: CSSProperties = {};
    if (hasTheme && !presetName && resolvedCss !== undefined) {
      (scopeStyle as Record<string, string>)["--pp-accent"] = resolvedCss;
    }
    if (hasIconStrokeWidth) {
      (scopeStyle as Record<string, string>)["--pp-icon-stroke-width"] = String(iconStrokeWidth);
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

export function useDensity(): ComponentDensity {
  return useContext(ConfigContext).density;
}

export function useShape(): ComponentShape {
  return useContext(ConfigContext).shape;
}

export function useTheme(): ThemeColor {
  return useContext(ConfigContext).theme;
}
