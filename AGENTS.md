## 绝对服从

- 禁止除了 props 以外的注释
- 创建新组件遵循 CONTRIBUTING.md
- 凡 `@base-ui/react` 已提供对应交互原语，禁止用低层原语（如 `Popover`）重新手写状态机与键盘导航
- 按职责组织文件,一个完整交互流程应保持在同一文件内可读;拆分为子组件、内部 hooks 或主题文件时,被拆出的部分必须是独立职责且单独阅读时仍有意义;禁止仅为缩短文件行数而割裂一个交互流程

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
