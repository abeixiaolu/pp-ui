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
      `[data-pp-theme="${preset}"] {\n  --primary: ${resolveThemeCss(preset)};\n  --color-on-primary: ${resolveOnPrimaryCss(preset)};\n}`
  ).join("\n\n");

  return `:root {\n  color-scheme: light dark;\n  --primary: ${defaultAccent};\n  --color-on-primary: ${defaultOnPrimary};\n}\n\n${presetRules}`;
}

export default defineConfig({
  pack: {
    // direction 只是对 Base UI 的纯再导出，作为额外入口才能同时产出可按需 require 的 CJS。
    entry: ["src/index.ts", "src/components/direction.tsx"],
    platform: "neutral",
    fixedExtension: true,
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: !process.argv.includes("--watch"),
    deps: {
      // 依赖保持外部化：产物只包含本包源码，便于按模块摇树并避免重复打包 Base UI。
      neverBundle: true,
    },
    inputOptions: {
      // preserveModules 下 "use client" 实际会保留在各自产物中，该告警为误报，直接忽略。
      onLog(level, log, handler) {
        if (log.code === "MODULE_LEVEL_DIRECTIVE") return;
        handler(level, log);
      },
    },
    outputOptions: {
      // 每个源码模块单独产出；模块顶部的 "use client" 会随各自 chunk 保留。
      preserveModules: true,
    },
    onSuccess: async () => {
      mkdirSync("dist", { recursive: true });
      const parts = [
        '@import "tw-animate-css";',
        // 产物按模块拆分后，类名散落在 dist 的各个 .mjs/.cjs 中；全量扫描以免漏掉任意值类名。
        '@source "./**/*.mjs";',
        '@source "./**/*.cjs";',
        // theme 先生成 @theme static 的 :root 圆角；tokens 必须在其后，
        // 才能让 [data-pp-shape] 的运行时覆写生效。预设规则最后覆盖默认 --primary。
        readFileSync("src/styles/theme.css", "utf8").trim(),
        readFileSync("src/styles/tokens.css", "utf8").trim(),
        buildThemePresetsCss(),
      ];
      writeFileSync("dist/tokens.css", `${parts.join("\n\n")}\n`, "utf8");

      // 单独输出 theme.css（仅 token 定义 + 圆角形态，不含旧命名/组件样式），
      // 供需要自行组合外部样式（如 micro-frontend 全屏容器）的业务方按需引入。
      const themeOnly = [
        '@import "tw-animate-css";',
        '@source "./**/*.mjs";',
        '@source "./**/*.cjs";',
        readFileSync("src/styles/theme.css", "utf8").trim(),
      ];
      writeFileSync("dist/theme.css", `${themeOnly.join("\n\n")}\n`, "utf8");
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
