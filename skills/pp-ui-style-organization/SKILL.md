---
name: pp-ui-style-organization
description: >-
  Restructure @palmpay/ui component style code the Nuxt UI way: one
  tailwind-variants recipe per component with named slots, extracted out of
  component TSX, while keeping Tailwind v4 tokens. Use when refactoring pp-ui
  styles into multi-slot themes, extracting theme.ts, or aligning with Nuxt UI
  theme organization — not for consuming @palmpay/ui in an app (use skills/pp-ui).
---

# pp-ui 样式组织改造（对齐 Nuxt UI）

本 skill 指导**库内**如何按 Nuxt UI 的主题组织方式改造 `@palmpay/ui` 的样式代码。  
不要用它替代 [`skills/pp-ui`](../pp-ui/SKILL.md)（那是消费方接入手册）。

## 何时使用

- 要把某个组件的 `cva` / class 字符串从 TSX 实现里拆出去，改成一份多 slot 主题
- 要给复合组件补齐 Nuxt UI 那种「一个 recipe、多个命名 slot」
- 要对照 Nuxt UI 设计「应用级 / 子树级 / 实例级」样式覆盖，而不是现在只剩 `className`

## 先读这些约束（不可破坏）

来自 `AGENTS.md` / `CONTRIBUTING.md`，改造时全部保留：

1. Tailwind CSS **v4** 语法（`data-checked:`、`h-(--x)`、`bg-primary!` 等）
2. `packages/ui/src/styles/` 三文件：`tokens.css` / `theme.css` / `utilities.css`
3. 品牌主题预设唯一源：`packages/ui/src/config/theme.ts` + `ConfigProvider`
4. 全局圆角 `shape` / `rounded-pp-*` / `shapeMap`（`packages/ui/src/lib/shape.ts`）
5. 有 Base UI 原语就用 Base UI，禁止手写状态机
6. 按职责组织文件；拆分时被拆出的部分必须是独立职责且单独阅读时仍有意义；样式拆出后组件实现应更短，而不是更长
7. 变体样式收口在该组件的 `tailwind-variants` recipe（`slots` / `variants` / `compoundVariants`）内，用 `data-*` / `not-data-*` 表达状态
8. 包管理 / 脚本只用 **viteplus**

---

## Nuxt UI 怎么组织样式（研究摘要）

### 1. 主题与组件实现分离

- 主题文件在 `src/theme/<kebab-name>.ts`（如 `button.ts`、`input-menu.ts`），**不**写进组件 Vue 文件。
- 组件通过构建产物引用主题：`import theme from '#build/ui/button'`，再在运行时用 `tv({ extend: theme, ...overrides })`。

来源：

- [Theme Structure（贡献指南）](https://github.com/nuxt/ui/blob/v4/.github/contributing/theme-structure.md)
- [Button.vue](https://github.com/nuxt/ui/blob/v4/src/runtime/components/Button.vue)
- [src/theme/accordion.ts](https://github.com/nuxt/ui/blob/v4/src/theme/accordion.ts)（静态 slots 示例）
- [src/theme/button.ts](https://github.com/nuxt/ui/blob/v4/src/theme/button.ts)（动态 color + compoundVariants）

### 2. 主题对象四层结构

每个主题大致是：

| 键                           | 作用                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `slots`（或单元素的 `base`） | 每个 DOM 区域的基础 class                                                        |
| `variants`                   | 按 prop（color / size / disabled…）改**一个或多个 slot**                         |
| `compoundVariants`           | 多条件同时成立时的 class（可为 `class: string` 或 `class: { slotName: '...' }`） |
| `defaultVariants`            | prop 缺省值                                                                      |

贡献指南还规定了 slot 命名：`root` / `base` / `leading` / `trailing` / `leadingIcon` / `trailingIcon` / `label` / `content` / `overlay` / `header` / `body` / `footer`。

### 3. `tv` 如何合并 class

- 封装在 [`src/runtime/utils/tv.ts`](https://github.com/nuxt/ui/blob/v4/src/runtime/utils/tv.ts)：基于 `tailwind-variants` 的 `createTV`，并用 `tailwind-merge` 合并。
- 调用时：`tv({ extend: theme, ...appConfig.ui.button })({ color, variant, size, ... })` 得到 **各 slot 的函数**，如 `ui.base({ class: props.ui?.base })`。
- slot 值可以是：
  - **字符串 / 数组**：合并到默认 class 上
  - **函数 `(defaults) => classes`**：替换该 slot 已解析的 class（replacer）；旁路的普通 class 仍会合并

类型说明见 [`src/runtime/types/tv.ts`](https://github.com/nuxt/ui/blob/v4/src/runtime/types/tv.ts)。

### 4. 覆盖优先级（低 → 高）

官方文档 [Customize components](https://ui.nuxt.com/docs/getting-started/theme/components) + 源码：

1. **内置主题** `src/theme/*`
2. **全局** `app.config.ts` → `ui.<component>`（`defu` 深合并进 `tv({ extend: theme, ... })`）
3. **子树** `<UTheme :ui :props>`（[`Theme.vue`](https://github.com/nuxt/ui/blob/v4/src/runtime/components/Theme.vue) + [`useComponentProps`](https://github.com/nuxt/ui/blob/v4/src/runtime/composables/useComponentProps.ts)）
4. **实例** `:ui`（按 slot）与 `class`（作用于 `root`/`base`）——文档写明它们优先于全局与已解析 variants

`useComponentProps` 的 prop 默认值链：

`显式 prop > 最近 UTheme > app.config.ui.<name>.defaultVariants > withDefaults`  
（`ui` / `class` 是合并而不是整段替换。）

### 5. 语义 token，不用色板裸名

贡献指南要求主题里用语义色（`text-default`、`bg-elevated`、`ring-accented`、`primary`/`neutral`…），禁止直接写 Tailwind 色板。设计系统层再用 Tailwind v4 `@theme` 映射（见 [Design System](https://ui.nuxt.com/docs/getting-started/theme/design-system)）。

### 6. 目录与命名

- 主题：`src/theme/<kebab>.ts`
- 组件：`src/runtime/components/<Pascal>.vue`
- 共享 variants 可从一个 theme 文件 import 到另一个（贡献指南「Reusing Variants」）

---

## pp-ui 现状（对照）

| 维度         | 现状                                                           | 路径                                                                     |
| ------------ | -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| CSS token    | 三文件拆分，构建合并为 `tokens.css`                            | `packages/ui/src/styles/{tokens,theme,utilities}.css`                    |
| 品牌主题     | TS 预设 → `data-pp-theme` / `--pp-accent`                      | `packages/ui/src/config/theme.ts`、`config-provider.tsx`                 |
| 变体引擎     | `class-variance-authority`（`cva`）+ `cn`（`tailwind-merge`）  | 各组件；`packages/ui/src/lib/cn.ts`                                      |
| 样式放置     | **多数写在组件 TSX 内**；仅 Select 抽出                        | 例：`button/button.tsx` 内 `buttonVariants`；`select/variants.ts`        |
| 多部件       | 多份 `cva` 或 JSX 内联 class，**无统一 slots 表**              | Select 较好；Button/Dialog 等仍偏「单根 cva」                            |
| 覆盖层       | 几乎只有实例 `className`；无 `ui` slot map；无应用级组件主题表 | `ConfigProvider` 只管 density/shape/locale/theme 色，不管组件 slot class |
| 消费方 skill | 讲如何接入库                                                   | `skills/pp-ui/SKILL.md`（勿与本改造手册合并）                            |

差异一句话：**Nuxt UI 把「主题表」当成一等公民并从实现中拆出；pp-ui 已有完善 token / shape / ConfigProvider，但组件级样式组织仍以「写在 TSX 里的 cva」为主。**

---

## 已定决策（2026-12-10）

采用 Nuxt UI 那种**多 slot 主题**：每个组件一份 recipe，用 `tailwind-variants` 的 `slots` 描述各个部件。

- 样式引擎换成 `tailwind-variants`，不再把「继续只用 `cva`」当作默认。
- 实例级 `ui` slot 覆盖、Provider 级组件主题仍是后续可选，这次没有一并定下来。
- 不引入 Nuxt/Vue 构建（`#build`、`app.config.ts`），也不复制 Nuxt 的 `tv.ts` 包装层。

---

## 改造目标（适配 React / pp-ui，不是照搬 Vue）

**要学的是组织方式，不是把栈换成 Nuxt。**

目标形态：

1. **每个组件一份 `theme.ts`**，用一个 `tv({ slots, variants, compoundVariants, defaultVariants })` 导出。多部件和单根都走这份 recipe：单根至少有一个 `base`（或 `root`）slot。不要再为同一组件保留多份并列的 `cva`。
2. **组件 TSX 只消费 slot 函数**：`const { base, label } = theme({ size, variant })`，再 `base({ class: className })`。TSX 不含大段 class 字符串。
3. **slot 命名**尽量对齐 Nuxt 约定（`root`/`base`/`trigger`/`content`/`leadingIcon`…），并与已有 `data-slot` 一致（`CONTRIBUTING.md` 3.1）。
4. **覆盖层（分阶段）**：
   - Phase A（必须）：抽出多 slot 的 `theme.ts`，组件改为调用 slot 函数；实例仍用现有 `className`。
   - Phase B（可选，未定）：为复合组件增加 `ui?: Partial<Record<SlotName, string>>`，把对应 slot 的 class 传进该 slot 函数。
   - Phase C（可选，未定）：`ConfigProvider` 或专用 Provider 支持组件级默认主题，用 React Context 和 `tv` 的 `extend`，**不要**引入 `#build` / `app.config.ts`。
5. **用 `tailwind-variants`**。从 `tailwind-variants/config` 导入 `createTV`，用 `twMergeConfig` 传入与 `packages/ui/src/lib/cn.ts` 里 `extendTailwindMerge` 相同的分组：`text-pp-*`、`rounded-pp-*`、`shadow-pp-*`。默认入口遇到 `twMergeConfig` 会抛错。不配这份分组，slot 上的覆盖合并不掉这些自定义类。迁移完成前旧 `cva` 可以暂时留着，但同一组件不要 `cva` 和 `tv` 两套并存。
6. **语义 class 继续走 pp token**（`bg-primary`、`text-main`、`rounded-pp-sm`…），不要引入 Nuxt 的 `text-default` / `bg-elevated` 命名去替换现有体系。

建议目录（在现有 `components/<slug>/` 内，不强制新建顶层 `theme/`）：

```text
packages/ui/src/components/<slug>/
  <slug>.tsx          # 行为 + 组装；引用样式表
  theme.ts            # 一份 tv recipe：slots + variants
  types.ts            # 可选：SlotName、UiProp
  index.ts
  <slug>.test.tsx
```

Select 现有的 `variants.ts` 在改造该组件时并入 `theme.ts` 的 slots，不要长期保留两份样式表。

---

## 迁移步骤（按组件执行）

对**一个**组件跑完再下一个；禁止大爆炸全库替换。

### Step 0 — 基线

- `git status` 干净或只含本组件改动
- 记下现有公开 API（props、`data-*`、`data-slot`）
- 跑该组件测试：`vp test packages/ui/src/components/<slug>`（以仓库实际 viteplus 命令为准）

### Step 1 — 列出 slots

从 JSX 标出每个需要独立 class 的节点，写成表：

| slot | DOM / 职责 | 现有 class 来源   |
| ---- | ---------- | ----------------- |
| base | 根交互节点 | `cva(...)` 或内联 |
| …    | …          | …                 |

验收：表与渲染树一一对应；slot 名符合约定或已有 `data-slot`。

### Step 2 — 写成一份多 slot 的 `theme.ts`

- 用项目内配置好的 `tv` 写 `slots`，每个需要独立 class 的节点一个 slot
- 把原来的多份 `cva(...)` 和静态 class 字符串移进这份 recipe 的 `slots` / `variants`
- 一个 variant（如 `size`）若同时影响多个部件，写成按 slot 划分的对象，不要再拆成多个 `cva`
- 状态仍用 `data-*` 选择器写在 slot 字符串里（pp-ui 惯例），不要为每个状态都造一个 variant，除非它已是公开 prop

验收：

- TSX 中不再出现超过 ~3 行的裸 class 字符串（`cn` 入参除外）
- 样式文件可被单测 import；组件文件行数下降，职责清晰
- typecheck 通过

### Step 3 — 接线与 `data-slot`

- 每个 slot 根节点带稳定 `data-slot="<name>"`（若尚无）
- `className` 只合并到约定的 root/base（与 Nuxt `class` → base 一致）

验收：现有单测 + 快照/行为测全绿；文档示例无需改 API。

### Step 4 —（可选）`ui` prop

```ts
ui?: Partial<{ base: string; leadingIcon: string; /* slots */ }>;
// 使用：slots.base({ class: [ui?.base, className] })
```

验收：`ui.base` 能覆盖同组冲突 utility（依赖 `cn`/`tailwind-merge`）；未传 `ui` 时视觉零变化。

### Step 5 —（可选）Provider 级默认

仅在多个业务方反复要「全局改 Button 圆角/默认 variant」时做。挂到 `ConfigProvider` 扩展字段或并列 `ComponentThemeProvider`，合并顺序对齐 Nuxt：

`内置 theme < Provider components.<name> < 实例 ui/className`

验收：scoped Provider 不影响外部；文档写清优先级。

### Step 6 — 文档与贡献约定

- 在 `CONTRIBUTING.md` 补一句：「新组件样式默认放 `theme.ts`，用一份 `tv` 的 slots，禁止在 TSX 堆 class」
- 组件文档的 Theme/Slots 表（若有）与文件导出同步
- **不要**改 `skills/pp-ui` 的消费方说明，除非公开了新的 `ui` API

---

## 每步通用验收清单

- [ ] 视觉：docs 站该组件各 variant/size/disabled/invalid 对比改造前
- [ ] API：无非必要 breaking；若加 `ui`，为可选
- [ ] Token：无硬编码色值 / 无 v3 语法 / 无散落 `rounded-[Npx]`
- [ ] Shape：仍走 `rounded-pp-*` 与 shape roles
- [ ] 测试：组件测 + 相关 popup/守卫测
- [ ] 职责分离：样式与行为分离；文件按职责组织，不因行数机械拆分
- [ ] 未引入 Nuxt/Vue 构建耦合（`#build`、`app.config`、`defu` 非必须）

---

## 反模式（禁止）

1. 复制 Nuxt 的 `tv.ts` 包装层或 `#build` 主题注入。用一个配置了 pp merge 分组的 `createTV` 即可。也不要一次把所有组件从 `cva` 迁走。
2. 把 `tokens.css` 语义改名成 Nuxt 的 `text-default` 等——两套设计系统不要混名
3. 在 CSS 手写 `[data-pp-theme="..."]`——仍以 `config/theme.ts` 为唯一源
4. 用 `ui` 覆盖去绕开 Base UI 行为或拆掉 `data-*` 状态约定
5. 一次 PR 改造所有组件——按组件切片
6. 把本改造手册写进 `skills/pp-ui/SKILL.md`——受众不同（库维护 vs 业务接入）

---

## 推荐落地顺序

1. **Select**：已有 4 份 `cva`（trigger / tag / tag remove / option），合成一份 `tv` slots，作为多 slot 样板
2. **Dialog**：内容区有 `cva`，header / body / footer 仍是内联 class，收进同一份 slots
3. **Button / Input / Badge**：单根或少量 slot，沿用同一 recipe 形态
4. **Toast / Tabs**：多 slot，补 `data-slot`
5. 实例 `ui` 与 Provider 级主题仍未定，模式稳定且用户确认后再做

---

## 参考链接（均需以你读到的版本为准）

- https://github.com/nuxt/ui/blob/v4/.github/contributing/theme-structure.md
- https://github.com/nuxt/ui/blob/v4/src/runtime/utils/tv.ts
- https://github.com/nuxt/ui/blob/v4/src/runtime/types/tv.ts
- https://github.com/nuxt/ui/blob/v4/src/runtime/components/Button.vue
- https://github.com/nuxt/ui/blob/v4/src/runtime/components/Theme.vue
- https://github.com/nuxt/ui/blob/v4/src/runtime/composables/useComponentProps.ts
- https://github.com/nuxt/ui/blob/v4/src/theme/button.ts
- https://github.com/nuxt/ui/blob/v4/src/theme/accordion.ts
- https://ui.nuxt.com/docs/getting-started/theme/components
- https://ui.nuxt.com/docs/getting-started/theme/design-system
- 本仓库：`AGENTS.md`、`CONTRIBUTING.md`、`packages/ui/src/styles/*`、`packages/ui/src/config/*`、`packages/ui/src/components/select/variants.ts`
