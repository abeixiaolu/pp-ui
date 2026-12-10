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
}

export const THEME_PRESETS: Record<ThemePreset, ThemePresetConfig> = {
  business: { label: "Business", light: "#6A35FF", dark: "#6A35FF", onPrimary: "#FFFFFF" },
  oneloop: { label: "Oneloop", light: "#2D7FFB", dark: "#2D7FFB", onPrimary: "#FFFFFF" },
  easeid: { label: "EaseID", light: "#221DFF", dark: "#221DFF", onPrimary: "#FFFFFF" },
  fx: { label: "FX", light: "#1ACB2D", dark: "#40E252", onPrimary: "#17171B" },
  flexi: { label: "Flexi", light: "#19B8EA", dark: "#19B8EA", onPrimary: "#17171B" },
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
