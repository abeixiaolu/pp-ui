# Palm UI (`@palmpay/ui`)

PalmPay 面向 Web 中后台的轻量级 React 组件库。

- **底层原语**：[Base UI](https://base-ui.com) (`@base-ui/react`) + Tailwind CSS v4
- **分发方式**：私有 npm 包（`@palmpay/ui`），按需 Tree-shaking
- **文档系统**：[Fumadocs](https://fumadocs.dev) + MDX，原生支持中英文文档
- **浏览器基线**：依赖 CSS `light-dark()` 与 `color-mix()`，支持 Chrome 123+、Safari 17.5+、Firefox 120+

## 目录结构

```text
pp-ui/
├── packages/
│   └── ui/          # @palmpay/ui 组件库源码与 npm 构建产物
└── apps/
    └── docs/        # Fumadocs MDX 文档站（支持 /zh 与 /en）
```

## 快速开始

```bash
pnpm install
pnpm build:ui      # 构建 @palmpay/ui
pnpm test          # 运行组件单元测试
pnpm dev:docs      # 启动文档站 http://localhost:3000
```

## 代码质量与工具链（Vite+）

仓库已统一迁移至 [Vite+](https://viteplus.dev) (`vp`) 工具链，将静态检查（Oxlint）、格式化（Oxfmt）、组件库打包（Rolldown / tsdown）与单元测试（Vitest）收敛到根目录 `vite.config.ts` 与 `packages/ui/vite.config.ts` 中：

```bash
pnpm lint          # 运行 vp lint（Oxlint 静态检查，配置在根目录 vite.config.ts）
pnpm lint:fix      # 自动修复可修复的 lint 问题
pnpm format        # 运行 vp fmt（Oxfmt 格式化全仓源码，配置在根目录 vite.config.ts）
pnpm format:check  # 校验格式是否符合规范（不修改文件）
pnpm test          # 运行 vp test run（Vitest 单元测试，配置在 packages/ui/vite.config.ts）
pnpm test:browser  # 运行 Playwright 浏览器级回归测试（需先安装 @playwright/test 与浏览器）
pnpm build:ui      # 运行 vp pack（tsdown 组件库构建，配置在 packages/ui/vite.config.ts）
pnpm check         # 全量门禁：lint + format:check + typecheck + test + build
```

自建 CI/CD 流水线可直接执行 `pnpm check` 作为合并与发布前的一站式校验入口。

## 版本管理与发包（Changesets）

仓库使用 [Changesets](https://github.com/changesets/changesets) 管理 `@palmpay/ui` 版本号与 Changelog（已配置忽略私有文档站 `docs`，默认 `access: "restricted"`，如需适配内部私有源可在 `.changeset/config.json` 中调整）：

```bash
pnpm changeset         # 新增一条变更记录（交互式选择 semver 级别与变更说明）
pnpm version-packages  # 消费变更记录，更新 package.json 版本与 CHANGELOG.md
pnpm release           # 构建 @palmpay/ui 并发布到 npm 源
```
