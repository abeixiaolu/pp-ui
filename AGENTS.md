## 绝对服从

- 禁止除了 props 以外的注释
- 创建新组件遵循 CONTRIBUTING.md
- 凡 `@base-ui/react` 已提供对应交互原语，禁止用低层原语（如 `Popover`）重新手写状态机与键盘导航
- 单组件文件不超过 350 行，超出必须拆分为子组件或内部 hooks

## Tailwind CSS v4 语法规范

编写或修改组件样式时必须使用 Tailwind CSS v4 原生语法，禁止沿用 v3 写法：

| 场景                     | ❌ 禁止（v3 / 硬编码）                                                                                   | ✅ 要求（v4 / Token）                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| CSS 变量                 | `h-[var(--x)]`、`ring-[color:var(--pp-focus-ring)]`                                                      | `h-(--x)`、优先使用 `@theme inline` 语义类（如 `ring-focus`）                                                  |
| Important 修饰符         | `!bg-primary`、`active:!bg-...`                                                                          | `bg-primary!`、`active:bg-...!`                                                                                |
| `data-*` / `aria-*` 变体 | `data-[hovering]:`、`data-[checked]:`                                                                    | `data-hovering:`、`data-checked:`                                                                              |
| `has-*` 变体             | `has-[:disabled]:`、`has-[:focus-visible]:`、`has-[[aria-invalid=true]]:`、`has-[[aria-disabled=true]]:` | `has-disabled:`、`has-focus-visible:`、`has-aria-invalid:`、`has-aria-disabled:`                               |
| 字号与行高               | `text-[16px] leading-6`、`text-[14px] leading-[22px]`、`text-[12px] leading-5`                           | `text-pp-lg`、`text-pp-md`、`text-pp-sm`（以及 `text-pp-title` / `text-pp-subtitle` / `text-pp-body-compact`） |
| 数值工具类               | `z-[1]`、`duration-[160ms]`、`outline-offset-[-1px]`                                                     | `z-1`、`duration-160`、`-outline-offset-1`                                                                     |

## 样式与 Token 维护约定

- `packages/ui/src/styles/` 按职责分为三份：`tokens.css`（语义变量）、`theme.css`（`@theme inline` 映射）、`utilities.css`（动画与工具类），构建时自动合并为 `dist/tokens.css`。
- 在 `theme.css` 新增 `--text-pp-*`、`--radius-pp-*` 或 `--shadow-pp-*` 时，必须同步注册到 `packages/ui/src/lib/cn.ts` 的 `extendTailwindMerge` 配置中，避免与颜色类合并冲突。
- 品牌主题预设以 `packages/ui/src/config/theme.ts` 为唯一数据源，禁止在 CSS 中手写 `[data-pp-theme="..."]`。
- 样式变体统一收口在 `cva` 内，使用 `data-*` / `not-data-*` 表达状态，避免在 `cva` 外拆散平行样式对象。

## 交互与微动效规范

- **动效分级与慢进快出**：统一使用 `--pp-duration-enter-*` / `--pp-duration-exit-*` 与 `--pp-ease-spring-fast` / `--pp-ease-spring-moderate` / `--pp-ease-spring-slow`（CSS `linear()` 弹簧曲线，对应 `ease-pp-spring-*`），严格遵循退场快于入场。
- **物理按压红线**：禁止使用 `active:scale-*`（宽按钮会产生视觉变形）；实体与描边按钮统一使用 1px 等距阴影内缩反馈。
- **必用复用原语**：
  - 图标双态切换：`<IconSwap>`
  - 列表 / 菜单共享悬停：`useFluidHover` + `<FluidHoverHighlight>`
  - 浮层动效与护盾：`popupMotionClass` / `popupPositionerClass` / `PopupShield`
  - 嵌套浮层表面：`<Elevated>`
  - 全局图标槽位：`<IconSlot>`（配合 `<IconProvider>`）
- **选中加粗不抖动**：选中态需要切换字重的交互项，必须使用 ghost-span 预占粗体宽度，避免布局横向抖动。
- **无障碍降级**：`motion-reduce:` 下保留 `opacity` / `color` 渐变，仅关闭位移、缩放与模糊效果。
