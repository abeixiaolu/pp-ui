import { defineConfig } from "vite-plus";

const ignorePatterns = [
  "node_modules",
  "**/dist/**",
  "**/.output/**",
  "**/.tanstack/**",
  "**/.nitro/**",
  "**/routeTree.gen.ts",
  "packages/icons/src/icons/**",
  "packages/icons/src/meta.ts",
  "**/out/**",
  "**/coverage/**",
  "pnpm-lock.yaml",
];

export default defineConfig({
  lint: {
    plugins: ["eslint", "typescript", "react", "jsx-a11y", "import", "unicorn", "oxc"],
    categories: {
      correctness: "error",
      suspicious: "warn",
    },
    env: {
      browser: true,
      es2022: true,
      node: true,
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      // 组件库常需显式 ARIA role（carousel/group/status 等），语义标签不适用
      "jsx-a11y/prefer-tag-over-role": "off",
      // Label 是原语，htmlFor 由调用方传入
      "jsx-a11y/label-has-associated-control": "off",
      "import/no-unassigned-import": ["warn", { allow: ["**/*.css"] }],
      "no-underscore-dangle": ["warn", { allow: ["_splat"] }],
      // 组件库大量使用「渲染期写 ref / 自管可变实例」等 React Compiler 启发式模式，
      // 且无头原语包裹层的事件键盘可达性由内部 primitives 负责。这里把它们降级为
      // 告警（规则仍启用、仍上报），避免历史噪声淹没真正的正确性错误。
      "react/refs": "warn",
      "react/immutability": "warn",
      "react-hooks/exhaustive-deps": "warn",
      "jsx-a11y/click-events-have-key-events": "warn",
      "jsx-a11y/no-static-element-interactions": "warn",
    },
    overrides: [
      {
        files: ["**/*.test.{ts,tsx}", "**/*.spec.{ts,tsx}"],
        plugins: ["vitest"],
        rules: {
          "vitest/expect-expect": [
            "error",
            {
              assertFunctionNames: ["expect", "expectNoA11yViolations"],
            },
          ],
        },
      },
    ],
    ignorePatterns,
  },
  fmt: {
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: true,
    singleQuote: false,
    trailingComma: "es5",
    endOfLine: "lf",
    ignorePatterns,
  },
});
