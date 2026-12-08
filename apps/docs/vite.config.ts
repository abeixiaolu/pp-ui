import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { palmApiTypesPlugin } from "./src/mdx/vite-api-types-plugin";
import { palmMdxPlugin } from "./src/mdx/vite-mdx-plugin";

const docsRootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    port: 3000,
  },
  plugins: [
    palmMdxPlugin(),
    palmApiTypesPlugin(docsRootDir),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
});
