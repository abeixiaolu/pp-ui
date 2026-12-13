# AGENTS.md — Palm UI 协作规范

> 面向在本仓库写代码的 AI / 人。**默认全部为强制要求**（MUST / NEVER）。
> 硬拦截：`pnpm lint`（Oxlint：React / TypeScript / jsx-a11y）与 `pnpm lint:ds`
> （`scripts/check-design-system.mjs` 样式红线，零依赖）。

## 0. 提交前自检（必跑）

```bash
pnpm exec vp check   # 格式 + Oxlint + 类型
pnpm lint:ds         # 设计系统红线扫描
pnpm test            # 组件测试
```

- 新组件 / 修改组件后补文档，并在侧栏给新组件标 `new` badge。
- 三项任一为红，先修代码，不要跳过。

## 1. 样式与 Token 封闭词表（MUST / NEVER）

**NEVER**

- 硬编码色值（`#fff`、`rgb()`、`hsl()`）或 Tailwind 默认色板（`gray-*` / `blue-*` / `red-*` 等）。
- Tailwind 任意值语法 `[...]`（`bg-[#..]` / `rounded-[6px]` / `duration-[80ms]` / `scale-[1.2]` …）。
- `transition-all`（必须显式声明过渡属性）。
- 第三方动画库（`framer-motion`、`motion/react`）。唯一例外：`src/lib/motion.ts` 适配层，新代码不要向其中新增用法。
- 旧命名回潮：`bg-bg-*` / `text-text-*` / `border-border-*` / `scrollbar-hide` / `danger*`（用 `error`）。

**MUST — 属性命名空间对照**

| 用途 | 合法工具类                                                                                                                                                                                   |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 背景 | `bg-layout` / `bg-container` / `bg-elevated` / `bg-spotlight` / `bg-mask`                                                                                                                    |
| 文字 | `text-default` / `text-secondary` / `text-tertiary` / `text-disabled` / `text-inverse`（`text-primary` **仅**品牌紫）                                                                        |
| 描边 | `border-strong` / `border-default` / `border-subtle` / `border-focus`（`border-primary` **仅**品牌紫）                                                                                       |
| 填充 | `fill-primary` / `fill-secondary` / `fill-tertiary` / `fill-quaternary`（`bg-elevated` 浮层内悬停用 `fill-secondary`）                                                                       |
| 圆角 | `rounded-control`（仅单行交互控件）/ `rounded-md`（多行、高度可变容器）/ `rounded-lg`（大容器、浮层面板）/ `rounded-sm`（浮层内部选项、Checkbox）；`rounded-xs` 仅限图表色块、箭头等微小装饰 |

动效时长/缓动只允许 `duration-fast|normal|slow` 与 `ease-in|out|in-out`。

## 2. 微动效原子能力映射表

| 场景             | 用什么                                                                                                                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 可点击按压反馈   | `ui-press`                                                                                                                                                                               |
| 键盘焦点外框     | `ui-focus-ring`                                                                                                                                                                          |
| 浮层锚点感知弹出 | `ui-popover-motion`                                                                                                                                                                      |
| 流体悬停背景     | `src/primitives/useFluidHover.ts`（鼠标流体悬停，与选中态视觉通道分离）+ `src/primitives/use-fluid-hover-keyboard.ts`（绑定 Base UI `data-highlighted` / cmdk `data-selected` 兼容键鼠） |
| 防抖加载         | `src/primitives/useDelayedLoading.ts`                                                                                                                                                    |
| 图标形变         | `.t-icon-swap`                                                                                                                                                                           |

## 3. 组件架构契约

- **目录结构**：每个组件必须放在 `src/components/<name>/`（`<name>.tsx` + `<name>.test.tsx`（如有）+ `index.ts` 统一 `export * from "./<name>"`）；底层微动效原语放 `src/primitives/`，新增组件沿用该目录规范。
- 全局配置统一通过 `useConfig()` 消费 `size`、`disabled`、`locale`、`getPopupContainer`；不要另建全局单例。
- 每个组件：透传原生 HTML 属性、转发 `ref`、合并内外事件（不覆盖调用方 handler）、SSR 安全。
- 渲染期**不得**访问 `window` / `document`；唯一 ID 用 `useId()`；副作用放 `useEffect` / 事件处理器。
- 视觉层（theme / primaryColor / shape / reducedMotion）走 DOM / CSS，逻辑层才进 React Context，避免全树重渲染。

## 4. 测试与防回归铁律

- **存量测试只读**：严禁为让测试通过而修改、削弱、`it.skip` 或删除存量断言。测试挂了默认视为源码回归；确需改测试，先在 PR/对话里列出「为什么必须改」，获批后再动。
- **拒绝凑数测试**：不测静态文案渲染、不写 `toMatchSnapshot`、不测具体 Tailwind 类名。只测行为契约：`getByRole` / ARIA / `userEvent` / 受控与非受控 / 键盘导航 / 边界与异常。
- **先列矩阵再写代码**：写测试前先给风险驱动的 Given-When-Then 清单（覆盖正常、键盘、受控、异常、SSR/清理），确认后再实现。
- **提交前必跑**：`pnpm exec vp check` + `pnpm lint:ds` + `pnpm test` 全绿。
