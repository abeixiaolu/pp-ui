import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom"],
  banner: {
    js: '"use client";',
  },
  onSuccess: async () => {
    mkdirSync("dist", { recursive: true });
    const tokensCss = readFileSync("src/styles/tokens.css", "utf8");
    writeFileSync("dist/tokens.css", `@source "./";\n\n${tokensCss}`, "utf8");
  },
});
