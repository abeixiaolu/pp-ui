import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/meta.ts"],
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
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
