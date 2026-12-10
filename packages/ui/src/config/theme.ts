export type ThemePreset = "business" | "oneloop" | "easeid" | "fx" | "flexi" | "logo" | "fluid";

export interface ThemeAccentPair {
  light: string;
  dark: string;
}

export type ThemeColor = ThemePreset | string | ThemeAccentPair;

export interface ThemePresetConfig {
  label: string;
  light: string;
  dark: string;
  onPrimary: string | ThemeAccentPair;
  primarySurface?: ThemeAccentPair;
}

export const THEME_PRESETS: Record<ThemePreset, ThemePresetConfig> = {
  business: {
    primarySurface: { light: "#E7DEFF", dark: "#2A2048" },
    label: "Business",
    light: "#6A35FF",
    dark: "#6A35FF",
    onPrimary: "#FFFFFF",
  },
  oneloop: {
    primarySurface: { light: "#CFE1FF", dark: "#1B3459" },
    label: "Oneloop",
    light: "#2D7FFB",
    dark: "#2D7FFB",
    onPrimary: "#FFFFFF",
  },
  easeid: {
    primarySurface: { light: "#EEFAFF", dark: "#EEFAFF" },
    label: "EaseID",
    light: "#221DFF",
    dark: "#221DFF",
    onPrimary: "#FFFFFF",
  },
  fx: {
    primarySurface: { light: "#E4F7F0", dark: "#213223" },
    label: "FX",
    light: "#1ACB2D",
    dark: "#40E252",
    onPrimary: "#17171B",
  },
  flexi: {
    primarySurface: { light: "#E8FDFF", dark: "#E8FDFF" },
    label: "Flexi",
    light: "#19B8EA",
    dark: "#19B8EA",
    onPrimary: "#17171B",
  },
  logo: { label: "PalmPay Logo", light: "#8F00FF", dark: "#8F00FF", onPrimary: "#FFFFFF" },
  fluid: {
    label: "Fluid",
    light: "#171717",
    dark: "#F5F5F5",
    onPrimary: { light: "#FAFAFA", dark: "#171717" },
  },
};

export const THEME_PRESET_ORDER: readonly ThemePreset[] = [
  "business",
  "oneloop",
  "easeid",
  "fx",
  "flexi",
  "logo",
  "fluid",
];

export const DEFAULT_THEME_PRESET: ThemePreset = "business";

export function isThemePreset(value: unknown): value is ThemePreset {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(THEME_PRESETS, value);
}

function toLightDarkCss({ light, dark }: ThemeAccentPair): string {
  return light === dark ? light : `light-dark(${light}, ${dark})`;
}

export function resolveThemeCss(theme: ThemeColor): string {
  if (isThemePreset(theme)) {
    return toLightDarkCss(THEME_PRESETS[theme]);
  }

  if (typeof theme === "string") {
    return theme;
  }

  return toLightDarkCss(theme);
}

export function resolveOnPrimaryCss(theme: ThemeColor): string {
  if (!isThemePreset(theme)) {
    return "#FFFFFF";
  }

  const { onPrimary } = THEME_PRESETS[theme];
  return typeof onPrimary === "string" ? onPrimary : toLightDarkCss(onPrimary);
}
