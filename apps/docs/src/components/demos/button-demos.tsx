"use client";

import { useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button, ConfigProvider, type ButtonSize, type ButtonVariant } from "@palmpay/ui";
import { ArrowRight, ChevronDown, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { DemoBox } from "../demo-box";

const VARIANTS_CODE = `import { Button } from "@palmpay/ui";

export function ButtonVariantsDemo() {
  return (
    <>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="dashed">Dashed</Button>
      <Button variant="filled">Filled</Button>
      <Button variant="text">Text</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Destructive</Button>
    </>
  );
}`;

const SIZES_CODE = `import { Button } from "@palmpay/ui";
import { Plus, Search } from "lucide-react";

export function ButtonSizesDemo() {
  return (
    <>
      <Button size="xl">XL</Button>
      <Button size="lg">Large</Button>
      <Button size="md">Medium</Button>
      <Button size="sm">Small</Button>
      <Button size="icon-md" variant="secondary" aria-label="Search">
        <Search />
      </Button>
      <Button size="icon-sm" variant="filled" aria-label="Add">
        <Plus />
      </Button>
    </>
  );
}`;

const ICONS_CODE = `import { Button } from "@palmpay/ui";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

export function ButtonIconsDemo() {
  return (
    <>
      <Button leadingIcon={<Plus />}>新建订单</Button>
      <Button variant="secondary" trailingIcon={<ArrowRight />}>
        下一步
      </Button>
      <Button variant="destructive" leadingIcon={<Trash2 />}>
        删除
      </Button>
    </>
  );
}`;

const LOADING_CODE = `import { useState } from "react";
import { Button } from "@palmpay/ui";

export function ButtonLoadingDemo() {
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1500);
  };

  return (
    <>
      <Button loading>Loading</Button>
      <Button variant="secondary" loading={loading} onClick={handleClick}>
        {loading ? "Submitting..." : "Click to load (1.5s)"}
      </Button>
      <Button disabled>Disabled</Button>
    </>
  );
}`;

const DENSITY_CODE = `import { Button, ConfigProvider } from "@palmpay/ui";

export function ButtonDensityDemo() {
  return (
    <ConfigProvider density="compact">
      <Button>Compact Primary</Button>
      <Button variant="secondary">Compact Secondary</Button>
    </ConfigProvider>
  );
}`;

const VARIANT_OPTIONS: readonly ButtonVariant[] = [
  "primary",
  "secondary",
  "dashed",
  "filled",
  "text",
  "link",
  "destructive",
];

const SIZE_OPTIONS: readonly ButtonSize[] = ["xl", "lg", "md", "sm", "icon-md"];

function PlayField({
  label,
  children,
  disabled = false,
}: {
  label: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <div
      className={`flex min-h-9 items-center justify-between pl-2 ${disabled ? "pointer-events-none opacity-40" : ""}`}
    >
      <span className="text-site-body text-[var(--ff-muted)]">{label}</span>
      {children}
    </div>
  );
}

function PlaySelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative inline-flex h-7 items-center">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-7 cursor-pointer appearance-none rounded-[var(--ff-radius-control,8px)] bg-transparent pr-6 pl-2 text-right text-site-body text-[var(--ff-fg)] outline-none hover:bg-[var(--ff-hover)] focus-visible:ring-1 focus-visible:ring-primary"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-1.5 size-3.5 text-[var(--ff-muted)]" />
    </label>
  );
}

function PlaySwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-[18px] w-8 shrink-0 cursor-pointer rounded-full transition-colors duration-100 ${
        checked ? "bg-primary" : "bg-[var(--ff-tint)]"
      }`}
    >
      <span
        className={`absolute top-[2px] size-3.5 rounded-full bg-white shadow-sm transition-transform duration-100 ${
          checked ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function ButtonPlaygroundDemo() {
  const location = useLocation();
  const isZh = !location.pathname.startsWith("/en");

  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [iconSlot, setIconSlot] = useState<"none" | "leading" | "trailing">("leading");
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [active, setActive] = useState(false);

  const isIconOnly = size.startsWith("icon");
  const label = isZh ? "确认结算" : "Approve Payout";

  const jsxSnippet = (() => {
    const props: string[] = [];
    if (variant !== "primary") props.push(`variant="${variant}"`);
    if (size !== "md") props.push(`size="${size}"`);
    if (!isIconOnly && iconSlot === "leading") props.push("leadingIcon={<Sparkles />}");
    if (!isIconOnly && iconSlot === "trailing") props.push("trailingIcon={<ArrowRight />}");
    if (loading) props.push("loading");
    if (active) props.push("active");
    if (disabled) props.push("disabled");
    if (isIconOnly) props.push('aria-label="Approve"');
    const propStr = props.length > 0 ? ` ${props.join(" ")}` : "";
    return isIconOnly
      ? `<Button${propStr}>\n  <Sparkles />\n</Button>`
      : `<Button${propStr}>${label}</Button>`;
  })();

  return (
    <div className="not-prose flex flex-col gap-4">
      <DemoBox code={jsxSnippet} minHeightClass="min-h-[280px]">
        <Button
          variant={variant}
          size={size}
          loading={loading}
          active={active}
          disabled={disabled}
          aria-label={isIconOnly ? label : undefined}
          leadingIcon={!isIconOnly && iconSlot === "leading" ? <Sparkles /> : undefined}
          trailingIcon={!isIconOnly && iconSlot === "trailing" ? <ArrowRight /> : undefined}
        >
          {isIconOnly ? <Sparkles /> : label}
        </Button>
      </DemoBox>

      <div>
        <div className="flex h-8 items-center pl-2">
          <span className="text-site-caption text-[var(--ff-fg)]">Playground</span>
        </div>
        <div className="mx-2 h-px bg-[var(--ff-hairline)]" />
        <PlayField label="variant">
          <PlaySelect
            value={variant}
            options={VARIANT_OPTIONS}
            onChange={(value) => setVariant(value as ButtonVariant)}
          />
        </PlayField>
        <PlayField label="size">
          <PlaySelect
            value={size}
            options={SIZE_OPTIONS}
            onChange={(value) => setSize(value as ButtonSize)}
          />
        </PlayField>
        <PlayField label="icon" disabled={isIconOnly}>
          <PlaySelect
            value={iconSlot}
            options={["none", "leading", "trailing"]}
            onChange={(value) => setIconSlot(value as "none" | "leading" | "trailing")}
          />
        </PlayField>
        <div className="mx-2 my-2 h-px bg-[var(--ff-hairline)]" />
        <PlayField label="loading">
          <PlaySwitch
            checked={loading}
            label="loading"
            onToggle={() => setLoading((value) => !value)}
          />
        </PlayField>
        <PlayField label="active">
          <PlaySwitch
            checked={active}
            label="active"
            onToggle={() => setActive((value) => !value)}
          />
        </PlayField>
        <PlayField label="disabled">
          <PlaySwitch
            checked={disabled}
            label="disabled"
            onToggle={() => setDisabled((value) => !value)}
          />
        </PlayField>
      </div>
    </div>
  );
}

export function ButtonVariantsDemo() {
  return (
    <DemoBox code={VARIANTS_CODE}>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="dashed">Dashed</Button>
      <Button variant="filled">Filled</Button>
      <Button variant="text">Text</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Destructive</Button>
    </DemoBox>
  );
}

export function ButtonSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE}>
      <Button size="xl">XL</Button>
      <Button size="lg">Large</Button>
      <Button size="md">Medium</Button>
      <Button size="sm">Small</Button>
      <Button size="icon-md" variant="secondary" aria-label="Search">
        <Search />
      </Button>
      <Button size="icon-sm" variant="filled" aria-label="Add">
        <Plus />
      </Button>
    </DemoBox>
  );
}

export function ButtonIconsDemo() {
  return (
    <DemoBox code={ICONS_CODE}>
      <Button leadingIcon={<Plus />}>新建订单</Button>
      <Button variant="secondary" trailingIcon={<ArrowRight />}>
        下一步
      </Button>
      <Button variant="destructive" leadingIcon={<Trash2 />}>
        删除
      </Button>
    </DemoBox>
  );
}

export function ButtonLoadingDemo() {
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1500);
  };

  return (
    <DemoBox code={LOADING_CODE}>
      <Button loading>Loading</Button>
      <Button variant="secondary" loading={loading} onClick={handleClick}>
        {loading ? "Submitting..." : "Click to load (1.5s)"}
      </Button>
      <Button disabled>Disabled</Button>
    </DemoBox>
  );
}

export function ButtonDensityDemo() {
  return (
    <DemoBox code={DENSITY_CODE}>
      <ConfigProvider density="compact">
        <Button>Compact Primary</Button>
        <Button variant="secondary">Compact Secondary</Button>
      </ConfigProvider>
    </DemoBox>
  );
}
