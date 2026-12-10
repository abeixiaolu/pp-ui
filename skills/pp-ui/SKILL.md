---
name: pp-ui
description: >-
  Build React UIs with Palm UI (@palmpay/ui) and @palmpay/icons — PalmPay's
  lightweight admin-console component library built on Base UI (@base-ui/react)
  and Tailwind CSS v4 with light/dark semantic tokens, 6 business-line theme
  presets, and global density/locale support via ConfigProvider. Use whenever
  the user mentions @palmpay/ui, @palmpay/icons, Palm UI, pp-ui, asks to build
  or refactor forms, controls, toolbars, settings, or admin-console interfaces
  in a project using @palmpay/ui, or asks to audit/fix Palm UI setup, tokens,
  or theme configuration. Always run the read-only stack check script first.
---

# Palm UI (`@palmpay/ui`)

Lightweight React UI component library for PalmPay admin consoles, built on
**Base UI (`@base-ui/react`)** and **Tailwind CSS v4** with native CSS
`light-dark()` semantic tokens (`--pp-*`) and automatic light/dark switching.

Machine-readable docs endpoints on the docs site:

- Index: `/llms.txt`
- Full site Markdown: `/llms-full.txt` (English: `/llms-full.txt?lang=en`)
- Single-page Markdown: `/llms/<slug>.md` (e.g. `/llms/components/button.md`,
  English: `/llms/en/components/button.md`)

## Every Run: Probe the Stack First

Before installing packages, editing CSS, or composing components, run the
read-only stack probe against the target app directory (the directory holding
its `package.json`; defaults to `.`):

```bash
node <skill>/scripts/check-stack.mjs [path/to/app]
```

The script uses only built-in Node modules, performs **zero writes**, and
reports every finding with `file:line` citations:

- React version
- Tailwind CSS v4 wiring (`tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/postcss`)
- `@palmpay/ui` and `@palmpay/icons` installation status
- Global CSS import order (`@import "@palmpay/ui/tokens.css";` must appear
  **after** `@import "tailwindcss";`)
- `<ConfigProvider>` root wrapper presence and props

Treat the script output as ground truth for the current session; never cache
stack findings in project files.

## Core Principles

1. **Base UI + Tailwind CSS v4 native stack**
   - Components are built on `@base-ui/react` primitives and Tailwind CSS v4
     tokens. Do not re-implement accessible state machines or keyboard
     navigation with raw `<div>` elements when a `@palmpay/ui` component exists.
   - Use Tailwind CSS v4 native syntax (`data-checked:`, `has-aria-invalid:`,
     `has-disabled:`, `h-(--var)`, `bg-primary!`) and `@palmpay/ui` semantic
     classes (`bg-primary`, `bg-container`, `text-main`, `text-normal`,
     `text-assist`, `border-edge`, `rounded-pp-sm`, `shadow-pp-sm`, `text-pp-md`,
     `pp-tabular-nums`).

2. **Exact CSS import order**
   - In the global CSS entry (e.g. `src/styles/app.css` or `globals.css`),
     import `@palmpay/ui/tokens.css` **immediately after**
     `@import "tailwindcss";`:

   ```css
   @import "tailwindcss";
   @import "@palmpay/ui/tokens.css";
   ```

   - `@palmpay/ui/tokens.css` includes `@source` scanning rules and `@theme inline`
     token mappings. Importing it before `tailwindcss` breaks layer/token
     precedence.

3. **Centralize theme, density, and locale in `<ConfigProvider>`**
   - Wrap the application root with `<ConfigProvider>` from `@palmpay/ui`:

   ```tsx
   import { ConfigProvider, zhCN } from "@palmpay/ui";

   <ConfigProvider theme="business" density="default" locale={zhCN}>
     <App />
   </ConfigProvider>;
   ```

   - Built-in business-line presets (`ThemePreset`): `business` (default),
     `oneloop`, `easeid`, `fx`, `flexi`, `logo`, `fluid`. Custom single color
     (`theme="#FF5A00"`) and light/dark pairs
     (`theme={{ light: "#1ACB2D", dark: "#40E252" }}`) are also supported.
   - By default `ConfigProvider` syncs the theme to `document.documentElement`
     so portalled popups (like `Select`) inherit it automatically. Pass `scoped`
     only when isolating a local preview card.
   - Omit explicit `size` props on `Button`, `Input`, `Switch`, and `Select`
     when you want them to respond automatically to `density="compact"`.

4. **Do not override internal DOM styles**
   - Prefer built-in semantic props (`variant`, `size`, `loading`, `disabled`,
     `invalid`, `allowClear`, `searchable`, `multiple`, `tone`, `orientation`)
     and CSS variables (`--pp-*`) over reaching into internal Base UI slots or
     overriding component padding/border/state colors with `!` utility hacks.
   - Compose layout around components using standard flex/grid containers and
     semantic surface/spacing tokens.

5. **Icons via `@palmpay/icons` & `<IconProvider>`**
   - Install `@palmpay/icons` for PalmPay outline (`AddIcon`), filled
     (`EmailFillIcon`), and colored (`FlagNgIcon`) icons. All icons are
     tree-shakeable (`"sideEffects": false`) and accept `size` and `className`.
   - Use `<IconProvider>` to override built-in semantic icon slots globally, and
     `<IconSlot>` when building custom components that respect global icon
     overrides.

6. **Interaction & Micro-Motion Discipline**
   - **Asymmetric timing & spring curves**: Use `--pp-duration-enter-*` /
     `--pp-duration-exit-*` and CSS `linear()` spring tokens
     (`--pp-ease-spring-fast`, `--pp-ease-spring-moderate`,
     `--pp-ease-spring-slow` / `ease-pp-spring-*`), always keeping exits faster
     than enters. Never use `transition-all`.
   - **No press distortion**: Never use `active:scale-*` on buttons or controls;
     solid and outline buttons use 1px inset press shadow feedback instead.
   - **Built-in system & motion primitives**:
     - `<Elevated>`: nested surface elevation context for popups, cards, or
       layered containers.
     - `<IconProvider>` / `<IconSlot>`: global semantic icon slot registry and
       consumer.
     - `<IconSwap>`: smooth two-state icon transitions (e.g. copy/check,
       expand/collapse, loading).
     - `useFluidHover` / `<FluidHoverHighlight>`: shared sliding hover
       highlight across list and menu items.
     - `<PopupShield>` / `popupMotionClass` / `popupPositionerClass`: standard
       popup enter/exit motion, positioning, and pointer-safety shield.
   - **No bold-on-active layout shift**: Reserve bold width with a hidden
     ghost-span whenever an active/selected item increases font weight.
   - **Reduced motion**: Under `motion-reduce:`, preserve `opacity` and `color`
     transitions while disabling translation, scaling, and blur.

## Component Catalog & Built-in Behaviors

Read [references/components.md](references/components.md) before composing any
component so you use exact prop names, variants, sizes, and built-in behaviors
(`Button`, `Input`, `Switch`, `Radio` / `RadioGroup` / `RadioCard`,
`ScrollArea`, `Select`, `ConfigProvider`, `Elevated`, `IconProvider` /
`IconSlot`, `IconSwap`, `useFluidHover` / `FluidHoverHighlight`, `PopupShield` /
`popupMotionClass`, and `@palmpay/icons`).

## Standard Delivery Checklist

1. Run `node <skill>/scripts/check-stack.mjs [target-dir]`.
2. Fix any missing dependency (`pnpm add @palmpay/ui` / `@palmpay/icons`),
   CSS import order issue, or missing `<ConfigProvider>` wrapper.
3. Consult [references/components.md](references/components.md) (or the
   component's `/llms/components/<slug>.md` doc) and compose using semantic
   variants and tokens.
4. For financial figures, balances, rates, and table numeric columns, apply
   `pp-tabular-nums` to prevent horizontal jitter.
5. Verify with the target project's typecheck/build command.
