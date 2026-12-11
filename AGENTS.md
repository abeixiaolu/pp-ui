# AGENTS

pp-ui monorepo，包含：

- `packages/icons` → `@palmpay/icons`
- `packages/ui` → `@palmpay/ui`
- `apps/docs` → 文档站

## 常用命令

以根目录 `package.json` 为准，例如：

- `pnpm dev:docs` — 启动文档站
- `pnpm icons:gen` — 从 SVG 生成图标组件
- `pnpm check` — lint + format:check + typecheck + test + build

## 环境

Node 与包管理只通过 Vite+ / 仓库现有 pnpm，不要用 brew 另装。

## Git

不要 commit、push，除非明确要求。

## 浏览器

仅针对fx agent: 查看页面时用命令行 `chrome-devtools`，不要用 chrome-devtools MCP。连续的操作尽量用 `&&` 串成一条命令。
