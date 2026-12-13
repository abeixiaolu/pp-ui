import { describe, expect, it } from "vite-plus/test";
import {
  isThemePreset,
  THEME_PRESET_ORDER,
  THEME_PRESETS,
  resolveOnPrimaryCss,
  resolveThemeCss,
} from "./theme";

describe("theme helpers", () => {
  it("validates theme presets accurately", () => {
    for (const preset of THEME_PRESET_ORDER) {
      expect(isThemePreset(preset)).toBe(true);
    }
    expect(isThemePreset("#FF5A00")).toBe(false);
    expect(isThemePreset({ light: "#111", dark: "#222" })).toBe(false);
    expect(isThemePreset(null)).toBe(false);
  });

  it("resolves single and light/dark CSS values", () => {
    expect(resolveThemeCss("business")).toBe("#6A35FF");
    expect(resolveThemeCss("fx")).toBe("light-dark(#1ACB2D, #40E252)");
    expect(resolveThemeCss("#FF5A00")).toBe("#FF5A00");
    expect(resolveThemeCss({ light: "#1ACB2D", dark: "#40E252" })).toBe(
      "light-dark(#1ACB2D, #40E252)"
    );
    expect(resolveThemeCss({ light: "#2D7FFB", dark: "#2D7FFB" })).toBe("#2D7FFB");
  });
});

function toLinear(c: number): number {
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function hexToRelativeLuminance(hex: string): number {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16) / 255;
  const g = Number.parseInt(normalized.slice(2, 4), 16) / 255;
  const b = Number.parseInt(normalized.slice(4, 6), 16) / 255;

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = hexToRelativeLuminance(hexA);
  const lumB = hexToRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("THEME_PRESETS onPrimary contrast", () => {
  it("provides dark onPrimary text for fx and flexi to meet WCAG AA 4.5:1", () => {
    for (const preset of ["fx", "flexi"] as const) {
      const config = THEME_PRESETS[preset];
      const onPrimary = config.onPrimary as string;
      expect(getContrastRatio(config.light, onPrimary)).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(config.dark, onPrimary)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("inverts fluid onPrimary per scheme to meet WCAG AA 4.5:1", () => {
    const { light, dark, onPrimary } = THEME_PRESETS.fluid;
    const pair = onPrimary as { light: string; dark: string };
    expect(getContrastRatio(light, pair.light)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(dark, pair.dark)).toBeGreaterThanOrEqual(4.5);
    expect(resolveThemeCss("fluid")).toBe("light-dark(#171717, #F5F5F5)");
    expect(resolveOnPrimaryCss("fluid")).toBe("light-dark(#FAFAFA, #171717)");
  });

  it("resolves onPrimary for all presets", () => {
    const stringPresets = THEME_PRESET_ORDER.filter(
      (preset) => typeof THEME_PRESETS[preset].onPrimary === "string"
    );
    for (const preset of stringPresets) {
      expect(resolveOnPrimaryCss(preset)).toBe(THEME_PRESETS[preset].onPrimary);
    }
    expect(resolveOnPrimaryCss("#6A35FF")).toBe("#FFFFFF");
  });
});
