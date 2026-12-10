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

function presetDeclarations(preset: ThemePreset) {
  const { primaryHover, primaryActive } = THEME_PRESETS[preset];
  return [
    `--pp-accent: ${resolveThemeCss(preset)};`,
    `--pp-on-primary-accent: ${resolveOnPrimaryCss(preset)};`,
    `--pp-accent-surface: ${presetSurface(preset)};`,
    `--pp-accent-hover: ${primaryHover ? resolveThemeCss(primaryHover) : "initial"};`,
    `--pp-accent-active: ${primaryActive ? resolveThemeCss(primaryActive) : "initial"};`,
  ].join("\n  ");
}
function buildThemePresetsCss(): string {
  const rules = THEME_PRESET_ORDER.map(
    (preset) => `[data-pp-theme="${preset}"] {\n  ${presetDeclarations(preset)}\n}`
  );
  return [
    `:root {\n  color-scheme: light dark;\n  ${presetDeclarations(DEFAULT_THEME_PRESET)}\n}`,
    ...rules,
  ].join("\n\n");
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
