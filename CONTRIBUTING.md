# Palm UI 组件开发公约（CONTRIBUTING）

本文档定义了 `@palmpay/ui` 组件库与文档站的核心开发规范。所有新增组件与现有组件改造均需遵循以下铁律，以确保 API 一致性、设计 Token 统一、无障碍合规以及零回归的研发体验。

---

## 1. 快速创建新组件

使用仓库内置脚手架一键初始化组件源码、导出入口、单元测试、交互 Demo 与中英文文档：

```bash
# 预览将创建与修改的文件（不写入磁盘）
pnpm new:component alert --zh "警告提示" --dry-run

# 正式生成组件脚手架
pnpm new:component alert --zh "警告提示"
```

脚手架会自动完成以下工作：

- **组件包 (`packages/ui`)**：
  - `packages/ui/src/components/<slug>/<slug>.tsx`：带 `"use client"`、`forwardRef`、`cva`、`useDensity` 与双语 JSDoc 的初始组件
  - `packages/ui/src/components/<slug>/index.ts`：组件、variants 与类型导出
  - `packages/ui/src/components/<slug>/<slug>.test.tsx`：基于 `vite-plus/test` 的单元测试模板
  - `packages/ui/src/index.ts`：自动追加对外导出
- **文档站 (`apps/docs`)**：
  - `apps/docs/src/components/demos/<slug>-demos.tsx`：初始交互 Demo
  - `apps/docs/src/components/demos/index.ts`：自动注册到统一 Demo 聚合入口（无需修改 `page.tsx`）
  - `apps/docs/content/docs/components/<slug>.mdx` & `<slug>.en.mdx`：中英文文档与 `<ApiTable />`
  - `apps/docs/content/docs/components/meta.json` & `meta.en.json`：自动加入侧边栏导航

---

## 2. API 命名铁律

### 2.1 受控 / 非受控状态对齐 Base UI

所有具备内部状态的组件必须同时支持受控与非受控模式，并严格统一 Prop 命名：

| 状态类型                                                   | 受控值    | 非受控默认值     | 变更回调          |
| ---------------------------------------------------------- | --------- | ---------------- | ----------------- |
| 通用值（Input / Select / Tabs / RadioGroup 等）            | `value`   | `defaultValue`   | `onValueChange`   |
| 浮层 / 展开态（Dialog / Popover / Tooltip / Accordion 等） | `open`    | `defaultOpen`    | `onOpenChange`    |
| 选中态（Checkbox / Switch 等）                             | `checked` | `defaultChecked` | `onCheckedChange` |

> 禁止混用 `visible` / `onChange` / `isOpen` 等历史或非标准命名。

### 2.2 尺寸与全局密度

- 标准尺寸档位为 `lg | md | sm`。`xl` 以及方形图标档 `icon-xl | icon-lg | icon-md | icon-sm` 仅用于 Button。
- 所有支持 `size` 的组件必须接入 `useDensity()`：当调用方未显式传入 `size` 时，自动根据 `ConfigProvider` 的 `density` 解析默认尺寸（`compact` -> `"sm"`，`default` -> `"md"`）。
- `className` 永远通过 `cn(..., className)` 合并到根元素类名列表的**最末尾**，保证外部样式覆盖可预测。

### 2.3 Ref 转发与多态渲染

- 所有渲染原生 DOM 节点的组件必须使用 `forwardRef` 转发 `ref`，并设置显式 `displayName`（例如 `Button.displayName = "Button"`）。
- 需要多态渲染（例如将按钮渲染为 `<a>` 或框架 `Link`）的交互组件，统一遵循 Base UI 的 `render` Prop 规范（配合 `nativeButton={false}` 等语义属性），不另造 `as` / `asChild` API。

---

## 3. 状态属性与样式规范

### 3.1 通过 `data-*` 暴露状态

组件的状态与变体必须通过标准 `data-*` 属性暴露在 DOM 上，严禁要求业务方依赖内部 Tailwind 类名进行样式覆盖或测试断言：

- `data-variant` / `data-size` / `data-orientation`：当前解析后的变体、尺寸与方向
- `data-state`：复合状态（如 `"open"` / `"closed"` / `"checked"` / `"unchecked"`）
- `data-disabled` / `data-loading` / `data-active`：布尔状态（生效时设为 `""`，否则 `undefined`）
- `data-slot`：多部件复合组件的子区域标识（如 `scroll-area` / `scroll-area-viewport`）

### 3.2 严禁硬编码颜色与字号，严格消费语义 Token

- **禁止**在组件样式中硬编码 `#hex`、`rgb()`、`oklch()`、Tailwind 默认色板（如 `bg-purple-600`、`text-gray-500`）或字号行高任意值（如 `text-[14px] leading-[22px]`）。
- 样式源码按职责拆分为三份，构建时自动聚合为 `@palmpay/ui/tokens.css`：
  - `packages/ui/src/styles/tokens.css`：`--pp-*` 语义变量
  - `packages/ui/src/styles/theme.css`：Tailwind v4 `@theme inline` 映射（含颜色、焦点环 `ring-focus`、字阶 `text-pp-lg / text-pp-md / text-pp-sm`、圆角 `rounded-pp-*`、阴影 `shadow-pp-*`、缓动 `ease-pp-*`）
  - `packages/ui/src/styles/utilities.css`：动画与滚动工具类
- 在 `theme.css` 中新增自定义 `--text-pp-*`、`--radius-pp-*`、`--shadow-pp-*` 时，必须同步注册到 `packages/ui/src/lib/cn.ts` 的 `extendTailwindMerge` 配置中，避免 `cn()` 合并冲突。
- 品牌主题预设以 `packages/ui/src/config/theme.ts` 为唯一数据源，构建时自动生成 `[data-pp-theme="..."]` CSS 规则，禁止在 CSS 中重复手写。
- 涉及金额、费率、余额、统计数字等**金融数据展示**时，统一添加 `tabular-nums`（等宽数字），避免数值跳动导致列错位。

### 3.3 统一使用 Tailwind CSS v4 语法

- CSS 变量使用 `h-(--var)` 而非 `h-[var(--var)]`，优先消费 `theme.css` 映射的语义类；
- Important 修饰符写在末尾：`active:bg-primary!` 而非 `active:!bg-primary`；
- 状态变体使用无括号写法：`data-checked:`、`data-hovering:`、`has-disabled:`、`has-focus-visible:`、`has-aria-invalid:`、`has-aria-disabled:`；
- 变体样式优先统一写在 `cva` 内，配合 `data-*` / `not-data-*` 控制状态切换。

---

## 4. 无障碍与国际化铁律

### 4.1 优先基于 `@base-ui/react` 构建交互组件

- 交互类组件（按钮、弹窗、下拉菜单、选择框、开关、标签页、提示气泡等）优先基于 `@base-ui/react` 无头原语构建，确保开箱即用的焦点管理、完整键盘导航（`Tab` / `Enter` / `Space` / `Escape` / 方向键）与正确的 ARIA 角色语义。
- 每个组件的单元测试文件（`<slug>.test.tsx`）都必须包含无障碍合规检查（使用 `packages/ui/src/test/a11y.ts` 提供的 `expectNoA11yViolations(container)` 结合 `axe-core` 自动化扫描，并配合角色查询），保证无障碍能力不随迭代退化。

### 4.2 严禁硬编码文案

- 组件内部禁止硬编码任何中文或英文默认文案及 `aria-label`（如 `"关闭"`、`"Loading"`、`"清空"`）。
- 所有内置提示文案与无障碍标签统一通过 `useLocale()` 从 `packages/ui/src/config/locales` 语言包读取，并同步维护 `zhCN` 与 `enUS` 词条。

---

## 5. 文档与版本发布规范

### 5.1 Props JSDoc 与自动 API 文档

组件 Props 接口中的每一个公开属性都必须编写规范的双语 JSDoc，包含英文描述、`@zh` 中文描述，以及有默认值时的 `@default` 标签：

```ts
export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Visual semantic variant of the alert.
   * @zh 警告提示的视觉语义变体。
   * @default "default"
   */
  variant?: AlertVariant;
}
```

中英文文档（`<slug>.mdx` 与 `<slug>.en.mdx`）统一使用 `<ApiTable path="../../packages/ui/src/components/<slug>/<slug>.tsx" name="<Pascal>Props" />` 自动提取生成 Props 表格，禁止手写维护 Props 列表。

### 5.2 提交前检查与版本记录

1. **全量校验**：提交代码前必须在仓库根目录通过完整检查（涵盖 `oxlint`、`oxfmt`、TypeScript 类型检查、Vitest 单测与全仓构建）：
   ```bash
   pnpm check
   ```
2. **变更集（Changeset）**：凡涉及 `@palmpay/ui` 对外功能新增、Bug 修复或破坏性变更，必须通过 Changesets 记录版本变更：
   ```bash
   pnpm changeset
   ```
   按提示选择 `@palmpay/ui` 与语义化版本级别（`patch` / `minor` / `major`），并填写清晰的变更说明。
