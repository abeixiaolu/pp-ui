"use client";

import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button, ConfigProvider, type ButtonSize, type ButtonVariant } from "@palmpay/ui";
import { ArrowRight, Check, Copy, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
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

export function ButtonPlaygroundDemo() {
  const location = useLocation();
  const isZh = !location.pathname.startsWith("/en");
  const { showToast } = useDocsSettings();

  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [iconSlot, setIconSlot] = useState<"none" | "leading" | "trailing">("leading");
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [active, setActive] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const handleCopyJsx = async () => {
    const ok = await copyToClipboard(jsxSnippet);
    if (!ok) return;
    setCopied(true);
    showToast({
      label: isZh ? "已复制 JSX 代码" : "Copied JSX snippet",
      tone: "success",
      durationMs: 1500,
    });
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="not-prose ff-instrument my-6">
      <div className="ff-instrument-inner overflow-hidden bg-[var(--ff-surface-2)]">
        <div className="grid grid-cols-1 divide-y divide-[var(--ff-hairline)] md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Live Stage */}
          <div className="pp-demo-stage flex min-h-[210px] flex-col items-center justify-center justify-between p-6 md:col-span-7">
            <div className="flex flex-1 items-center justify-center py-6">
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
            </div>

            {/* Live JSX Output Pill */}
            <div className="flex w-full items-center justify-between gap-2 rounded-[min(var(--ff-radius),8px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/90 px-3 py-2 shadow-[var(--ff-shadow-surface-2)] backdrop-blur-sm">
              <code className="min-w-0 flex-1 font-mono text-[11px] leading-[17px] break-words text-[var(--ff-muted)]">
                {jsxSnippet.replace(/\n\s*/g, " ")}
              </code>
              <button
                type="button"
                onClick={() => void handleCopyJsx()}
                aria-label="Copy JSX"
                className="ff-btn ff-btn-ghost size-6 shrink-0 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <span className="t-icon-swap" data-state={copied ? "b" : "a"}>
                  <span className="t-icon" data-icon="a">
                    <Copy className="size-3" />
                  </span>
                  <span className="t-icon" data-icon="b">
                    <Check className="size-3 text-primary" />
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="flex flex-col gap-3.5 bg-[var(--ff-surface-1)]/55 p-4 md:col-span-5">
            {/* Variant */}
            <div className="space-y-1.5">
              <span className="font-mono text-[10.5px] font-medium text-[var(--ff-subtle)]">
                variant
              </span>
              <div className="flex flex-wrap gap-1">
                {VARIANT_OPTIONS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVariant(v)}
                    className={`cursor-pointer rounded-[min(var(--ff-radius),6px)] px-2 py-1 font-mono text-[11px] transition-all duration-100 ${
                      variant === v
                        ? "bg-[var(--ff-surface-2)] font-medium text-primary shadow-[var(--ff-shadow-surface-2)]"
                        : "text-[var(--ff-muted)] hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="space-y-1.5">
              <span className="font-mono text-[10.5px] font-medium text-[var(--ff-subtle)]">
                size
              </span>
              <div className="flex flex-wrap gap-1">
                {SIZE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`cursor-pointer rounded-[min(var(--ff-radius),6px)] px-2 py-1 font-mono text-[11px] transition-all duration-100 ${
                      size === s
                        ? "bg-[var(--ff-surface-2)] font-medium text-primary shadow-[var(--ff-shadow-surface-2)]"
                        : "text-[var(--ff-muted)] hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Icon Slot */}
            {!isIconOnly && (
              <div className="space-y-1.5">
                <span className="font-mono text-[10.5px] font-medium text-[var(--ff-subtle)]">
                  icon
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
                  {(["none", "leading", "trailing"] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setIconSlot(slot)}
                      className={`cursor-pointer rounded-[min(var(--ff-radius),6px)] py-1 font-mono text-[11px] transition-all duration-100 ${
                        iconSlot === slot
                          ? "bg-[var(--ff-surface-2)] font-medium text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                          : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* States */}
            <div className="space-y-1.5">
              <span className="font-mono text-[10.5px] font-medium text-[var(--ff-subtle)]">
                state
              </span>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { key: "loading", active: loading, toggle: () => setLoading((v) => !v) },
                    { key: "active", active, toggle: () => setActive((v) => !v) },
                    { key: "disabled", active: disabled, toggle: () => setDisabled((v) => !v) },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    aria-pressed={st.active}
                    onClick={st.toggle}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[min(var(--ff-radius),6px)] border px-2 py-1 font-mono text-[11px] transition-all duration-100 ${
                      st.active
                        ? "border-primary/40 bg-primary/10 font-medium text-primary"
                        : "border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/60 text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        st.active ? "bg-primary" : "bg-[var(--ff-subtle)]/40"
                      }`}
                    />
                    <span>{st.key}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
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
