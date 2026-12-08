# PalmPay UI (`@palmpay/ui`)

PalmPay 面向 Web 中后台的轻量级 React 组件库。

- **底层原语**：[Base UI](https://base-ui.com) (`@base-ui/react`) + Tailwind CSS v4
- **分发方式**：私有 npm 包（`@palmpay/ui`），按需 Tree-shaking
- **文档系统**：[Fumadocs](https://fumadocs.dev) + MDX，原生支持中英文文档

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
