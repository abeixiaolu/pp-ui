import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "vite-plus";
import {
  DEFAULT_THEME_PRESET,
  THEME_PRESET_ORDER,
  THEME_PRESETS,
  type ThemePreset,
  resolveOnPrimaryCss,
  resolveThemeCss,
} from "./src/config/theme";

function presetSurface(preset: ThemePreset): string {
  const surface = THEME_PRESETS[preset].primarySurface;
  return surface ? resolveThemeCss(surface) : "initial";
}

function buildThemePresetsCss(): string {
  const defaultAccent = resolveThemeCss(DEFAULT_THEME_PRESET);
  const defaultOnPrimary = resolveOnPrimaryCss(DEFAULT_THEME_PRESET);
  const presetRules = THEME_PRESET_ORDER.map(
    (preset) =>
      `[data-pp-theme="${preset}"] {\n  --pp-accent: ${resolveThemeCss(preset)};\n  --pp-on-primary-accent: ${resolveOnPrimaryCss(preset)};\n  --pp-accent-surface: ${presetSurface(preset)};\n}`
  ).join("\n\n");

  return `:root {\n  color-scheme: light dark;\n  --pp-accent: ${defaultAccent};\n  --pp-on-primary-accent: ${defaultOnPrimary};\n  --pp-accent-surface: ${presetSurface(DEFAULT_THEME_PRESET)};\n}\n\n${presetRules}`;
}

export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: !process.argv.includes("--watch"),
    deps: {
      neverBundle: ["react", "react-dom"],
    },
    outputOptions: {
      banner: '"use client";',
    },
    onSuccess: async () => {
      mkdirSync("dist", { recursive: true });
      const parts = [
        '@source "./index.mjs";',
        buildThemePresetsCss(),
        readFileSync("src/styles/tokens.css", "utf8").trim(),
        readFileSync("src/styles/theme.css", "utf8").trim(),
        readFileSync("src/styles/utilities.css", "utf8").trim(),
      ];
      writeFileSync("dist/tokens.css", `${parts.join("\n\n")}\n`, "utf8");
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
