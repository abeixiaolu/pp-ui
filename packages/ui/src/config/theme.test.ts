import { describe, expect, it } from "vite-plus/test";
import { THEME_PRESET_ORDER, THEME_PRESETS, resolveOnPrimaryCss } from "./theme";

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
      expect(getContrastRatio(config.light, config.onPrimary)).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(config.dark, config.onPrimary)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("resolves onPrimary for all presets", () => {
    for (const preset of THEME_PRESET_ORDER) {
      expect(resolveOnPrimaryCss(preset)).toBe(THEME_PRESETS[preset].onPrimary);
    }
    expect(resolveOnPrimaryCss("#6A35FF")).toBe("#FFFFFF");
  });
});
