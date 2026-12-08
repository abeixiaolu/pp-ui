"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { zhCN, type Locale } from "./locales";

export type ComponentDensity = "default" | "compact";

export interface ConfigContextValue {
  /** Global density: "compact" maps default component sizes down one step (e.g. Button md → sm). */
  density: ComponentDensity;
  /** Locale dictionary used by built-in component copy and aria-labels. */
  locale: Locale;
}

const ConfigContext = createContext<ConfigContextValue>({
  density: "default",
  locale: zhCN,
});

export interface ConfigProviderProps {
  density?: ComponentDensity;
  locale?: Locale;
  children: ReactNode;
}

export function ConfigProvider({
  density,
  locale,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);
  const value = useMemo<ConfigContextValue>(
    () => ({
      density: density ?? parent.density,
      locale: locale ?? parent.locale,
    }),
    [density, locale, parent.density, parent.locale]
  );

  return (
    <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
  );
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
