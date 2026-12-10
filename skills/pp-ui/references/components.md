# `@palmpay/ui` & `@palmpay/icons` Component Reference

All UI components are exported from `@palmpay/ui`. Icons are exported from
`@palmpay/icons`.

---

## `ConfigProvider`

Global configuration provider for brand theme, density, and built-in component
copy/aria-labels.

```tsx
import { ConfigProvider, zhCN, enUS } from "@palmpay/ui";

<ConfigProvider theme="business" density="default" locale={zhCN}>
  <App />
</ConfigProvider>;
```

- **Props**:
  - `theme?: ThemeColor` — Preset (`"business" | "oneloop" | "easeid" | "fx" | "flexi" | "logo" | "fluid"`), single CSS color (`"#FF5A00"`), or `{ light: string; dark: string }`.
  - `density?: "default" | "compact"` — When `"compact"`, components without an explicit `size` prop step down one size automatically.
  - `locale?: Locale` — Built-in `zhCN` (default) or `enUS`. Controls built-in copy (e.g. `Input` clear button aria-label, `Select` placeholder/search/empty/select-all text).
  - `scoped?: boolean` — Default `false` (syncs theme to `document.documentElement` so portalled popups inherit it). Set `true` to scope theme to a local wrapper `<div>`.
  - `className?: string` — Applied to the wrapper `<div>` when `scoped` is `true`.
- **Hooks**: `useConfig()`, `useDensity()`, `useLocale()`, `useTheme()`.

---

## `Button`

Base UI Button primitive with 7 semantic variants, 4 standard sizes + 4 square
icon sizes, optical icon padding, loading state, and density response.

```tsx
import { Button } from "@palmpay/ui";
import { AddIcon } from "@palmpay/icons";

<Button variant="primary" leadingIcon={<AddIcon />}>
  Create Order
</Button>;
```

- **Variants (`variant`)**: `"primary"` (default) | `"secondary"` | `"dashed"` | `"filled"` | `"text"` | `"link"` | `"destructive"`.
- **Sizes (`size`)**: `"xl"` (48px) | `"lg"` (40px) | `"md"` (34px, default) | `"sm"` (24px) | `"icon-xl"` | `"icon-lg"` | `"icon-md"` | `"icon-sm"`.
- **Key Props**:
  - `loading?: boolean` — Renders spinner in the leading icon position, sets `aria-busy="true"`, and prevents duplicate clicks. When a leading icon exists, the spinner replaces it. For text-only buttons, the spinner appears before the text with a smooth width transition.
  - `leadingIcon?: ReactNode` / `trailingIcon?: ReactNode` — Automatically narrows padding on the icon side for optical balance.
  - `disabled?: boolean`
- **Built-in behavior**: When `size` is omitted, follows `ConfigProvider` `density` (`"compact"` maps `"md"` → `"sm"`). For `icon-*` buttons, always provide `aria-label`.

---

## `Input`

Single-line text field built on `@base-ui/react/input` with clear button,
icon slots, invalid state, and density response.

```tsx
import { Input } from "@palmpay/ui";
import { SearchIcon } from "@palmpay/icons";

<Input placeholder="Search merchant ID" leadingIcon={<SearchIcon />} allowClear />;
```

- **Sizes (`size`)**: `"lg"` (48px) | `"md"` (40px, default) | `"sm"` (32px).
- **Key Props**:
  - `allowClear?: boolean` — Default `true`. Shows a clear button only while focused and non-empty; label comes from `ConfigProvider` locale.
  - `leadingIcon?: ReactNode` / `trailingIcon?: ReactNode` — 16px icon slots colored with `--pp-icon`.
  - `aria-invalid?: boolean` — Applies error border (`border-error`) via `has-aria-invalid:`.
  - `disabled?: boolean`
- **Built-in behavior**: Omitting `size` follows `ConfigProvider` `density`. Supports controlled (`value` / `onChange`) and uncontrolled (`defaultValue`) usage.

---

## `Switch`

Boolean toggle built on `@base-ui/react/switch` with two sizes and density
response.

```tsx
import { Switch } from "@palmpay/ui";

<Switch defaultChecked aria-label="Enable notifications" />;
```

- **Sizes (`size`)**: `"md"` (44×22, default) | `"sm"` (32×16).
- **Key Props**: `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `size`.
- **Built-in behavior**: Omitting `size` maps `density="compact"` to `"sm"`. Always associate with a `<label>` or `aria-label`.

---

## `Radio`, `RadioGroup`, `RadioCard`

Mutually exclusive option controls built on `@base-ui/react/radio` and
`@base-ui/react/radio-group`.

```tsx
import { RadioGroup, Radio, RadioCard } from "@palmpay/ui";

<RadioGroup defaultValue="ngn" orientation="horizontal" gap="24">
  <Radio value="ngn">NGN</Radio>
  <Radio value="usd">USD</Radio>
</RadioGroup>

<RadioGroup defaultValue="acc-1" orientation="vertical">
  <RadioCard value="acc-1" tone="tint">
    Primary Settlement Account
  </RadioCard>
  <RadioCard value="acc-2" tone="neutral">
    Reserve Account
  </RadioCard>
</RadioGroup>
```

- **`RadioGroup` Props**:
  - `value` / `defaultValue` / `onValueChange` / `name` / `disabled`
  - `orientation?: "horizontal" | "vertical"` (default `"horizontal"`). Vertical groups use a fixed 12px row gap.
  - `gap?: "24" | "40"` (default `"24"`, horizontal only).
- **`Radio` Props**:
  - `value` (required, unique within group), `children` (optional label; omitting renders only the circular indicator), `disabled`.
- **`RadioCard` Props**:
  - `value` (required), `tone?: "neutral" | "tint"` (default `"neutral"`), `disabled`, `children`.
- **Built-in behavior**: Keyboard arrow navigation automatically selects the focused option (roving tabindex). Use Checkbox for multi-select or indeterminate states.

---

## `ScrollArea` & `ScrollBar`

Custom thin-thumb scroll container built on `@base-ui/react/scroll-area` with
automatic touch-device fallback to native momentum scrolling.

```tsx
import { ScrollArea } from "@palmpay/ui";

<ScrollArea className="h-64" viewportClassName="scroll-fade">
  {items}
</ScrollArea>;
```

- **Props**:
  - `orientation?: "vertical" | "horizontal" | "both"` (default `"vertical"`).
  - `viewportClassName?: string` — Apply `scroll-fade` (vertical) or `scroll-fade-x` (horizontal) here for edge-dissolve masks.
- **Built-in behavior**: Scrollbars remain hidden until hover or active scroll, widen on hover, and automatically fall back to native `overflow-*` containers on primary-touch devices via `useTouchPrimary()`.

---

## `Select`

Full-featured dropdown select built on Base UI primitives supporting single &
multiple modes, wrapping tags, local/remote search, option groups, and density
response.

```tsx
import { Select } from "@palmpay/ui";

<Select
  options={[
    { value: "ng", label: "Nigeria", description: "NGN" },
    { value: "gh", label: "Ghana", description: "GHS" },
  ]}
  searchable
  allowClear
  placeholder="Select country"
/>;
```

- **Sizes (`size`)**: `"lg"` | `"md"` (default) | `"sm"`. Follows `ConfigProvider` `density` when omitted.
- **Data**: `options: Array<SelectOption | SelectOptionGroup>`, where `SelectOption` has `{ value, label, description?, disabled?, icon?, meta? }` and `SelectOptionGroup` has `{ label, options }`.
- **Single & Multiple**:
  - `multiple?: boolean` — Value is `string | null` in single mode, `string[]` in multiple mode.
  - `maxTagCount?: number`, `maxTagPlaceholder?: (omitted: SelectOption[]) => ReactNode`, `maxCount?: number`, `showSelectAll?: boolean`.
- **Search & Remote Loading**:
  - `searchable?: boolean`, `searchValue?: string`, `onSearchChange?: (query: string) => void`, `searchPlaceholder?: string`.
  - Pass `filterOption={false}` with `onSearchChange` and `loading` for remote search.
- **Slots & Customization**:
  - `leadingIcon`, `renderOption`, `renderValue`, `dropdownHeader`, `dropdownFooter`, `emptyContent`, `dropdownMatchTriggerWidth` (default `true`).
- **Validation & State**: `invalid`, `aria-invalid`, `disabled`, `allowClear` (default `true`), `loading`.

---

## `@palmpay/icons`

Zero-runtime-dependency, tree-shakeable SVG icon package.

```tsx
import { AddIcon, EmailFillIcon, FlagNgIcon } from "@palmpay/icons";

<AddIcon size={16} className="text-main" />
<EmailFillIcon size={20} className="text-primary" />
<FlagNgIcon size={20} />
```

- **Naming**:
  - Outline (single color, `currentColor`): `<Name>Icon` (e.g. `AddIcon`, `SearchIcon`)
  - Filled (single color, `currentColor`): `<Name>FillIcon` (e.g. `EmailFillIcon`)
  - Colored (multi-color flags/brand marks, preserves original colors with `useId()`): `<Name>Icon` (e.g. `FlagNgIcon`)
- **Props**: `size?: number | string` (default `16`), `className?: string`, plus standard `<svg>` props.
