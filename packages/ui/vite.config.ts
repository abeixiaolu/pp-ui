import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: true,
    deps: {
      neverBundle: ["react", "react-dom"],
    },
    outputOptions: {
      banner: '"use client";',
    },
    onSuccess: async () => {
      mkdirSync("dist", { recursive: true });
      const tokensCss = readFileSync("src/styles/tokens.css", "utf8");
      writeFileSync("dist/tokens.css", `@source "./";\n\n${tokensCss}`, "utf8");
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
