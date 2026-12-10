import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "vite-plus";
import {
  DEFAULT_THEME_PRESET,
  THEME_PRESET_ORDER,
  resolveOnPrimaryCss,
  resolveThemeCss,
} from "./src/config/theme";

function buildThemePresetsCss(): string {
  const defaultAccent = resolveThemeCss(DEFAULT_THEME_PRESET);
  const defaultOnPrimary = resolveOnPrimaryCss(DEFAULT_THEME_PRESET);
  const presetRules = THEME_PRESET_ORDER.map(
    (preset) =>
      `[data-pp-theme="${preset}"] {\n  --primary: ${resolveThemeCss(preset)};\n  --primary-foreground: ${resolveOnPrimaryCss(preset)};\n}`
  ).join("\n\n");

  return `:root {\n  color-scheme: light dark;\n  --primary: ${defaultAccent};\n  --primary-foreground: ${defaultOnPrimary};\n}\n\n${presetRules}`;
}

export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
    platform: "neutral",
    fixedExtension: true,
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: !process.argv.includes("--watch"),
    deps: {
      neverBundle: ["react", "react-dom", "lucide-react"],
    },
    outputOptions: {
      banner: '"use client";',
    },
    onSuccess: async () => {
      mkdirSync("dist", { recursive: true });
      const parts = [
        '@import "tw-animate-css";',
        '@source "./index.mjs";',
        // tokens 先提供默认 --primary；预设规则必须在后，才能覆盖同特异性的 :root
        readFileSync("src/styles/tokens.css", "utf8").trim(),
        buildThemePresetsCss(),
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
