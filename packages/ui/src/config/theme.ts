export type ThemePreset = "business" | "oneloop" | "easeid" | "fx" | "flexi" | "logo";

export interface ThemeAccentPair {
  light: string;
  dark: string;
}

export type ThemeColor = ThemePreset | string | ThemeAccentPair;

export interface ThemePresetConfig {
  label: string;
  light: string;
  dark: string;
  onPrimary: string;
}

export const THEME_PRESETS: Record<ThemePreset, ThemePresetConfig> = {
  business: { label: "Business", light: "#6A35FF", dark: "#6A35FF", onPrimary: "#FFFFFF" },
  oneloop: { label: "Oneloop", light: "#2D7FFB", dark: "#2D7FFB", onPrimary: "#FFFFFF" },
  easeid: { label: "EaseID", light: "#221DFF", dark: "#221DFF", onPrimary: "#FFFFFF" },
  fx: { label: "FX", light: "#1ACB2D", dark: "#40E252", onPrimary: "#17171B" },
  flexi: { label: "Flexi", light: "#19B8EA", dark: "#19B8EA", onPrimary: "#17171B" },
  logo: { label: "PalmPay Logo", light: "#8F00FF", dark: "#8F00FF", onPrimary: "#FFFFFF" },
};

export const THEME_PRESET_ORDER: readonly ThemePreset[] = [
  "business",
  "oneloop",
  "easeid",
  "fx",
  "flexi",
  "logo",
];

export const DEFAULT_THEME_PRESET: ThemePreset = "business";

export function isThemePreset(value: unknown): value is ThemePreset {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(THEME_PRESETS, value);
}

export function resolveThemeCss(theme: ThemeColor): string {
  if (isThemePreset(theme)) {
    const { light, dark } = THEME_PRESETS[theme];
    return light === dark ? light : `light-dark(${light}, ${dark})`;
  }

  if (typeof theme === "string") {
    return theme;
  }

  return theme.light === theme.dark ? theme.light : `light-dark(${theme.light}, ${theme.dark})`;
}

export function resolveOnPrimaryCss(theme: ThemeColor): string {
  if (isThemePreset(theme)) {
    return THEME_PRESETS[theme].onPrimary;
  }

  return "#FFFFFF";
}
