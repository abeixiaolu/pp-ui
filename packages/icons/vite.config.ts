import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/meta.ts"],
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: !process.argv.includes("--watch"),
    deps: {
      neverBundle: true,
    },
    outputOptions: {
      // 每个图标单独产出，模块顶部的 "use client" 会随各自 chunk 保留。
      preserveModules: true,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
