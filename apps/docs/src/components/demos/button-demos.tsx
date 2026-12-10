"use client";

import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button, ConfigProvider, type ButtonSize, type ButtonVariant } from "@palmpay/ui";
import { ArrowRight, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { DemoBox } from "../demo-box";
import {
  PlayDivider,
  PlaySection,
  PlaySelect,
  PlaySwitch,
  PlaygroundLayout,
  PlaygroundPanel,
} from "../playground";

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
import { Plus } from "lucide-react";

export function ButtonLoadingDemo() {
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1500);
  };

  return (
    <>
      <Button loading>Loading</Button>
      <Button loading leadingIcon={<Plus />}>
        With icon
      </Button>
      <Button variant="secondary" loading={loading ? { delay: 200 } : false} onClick={handleClick}>
        {loading ? "Submitting..." : "Click to load (1.5s)"}
      </Button>
      <Button disabled>Disabled</Button>
    </>
  );
}`;

const BLOCK_CODE = `import { Button } from "@palmpay/ui";

export function ButtonBlockDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Button block>Primary Block</Button>
      <Button block variant="secondary">
        Secondary Block
      </Button>
    </div>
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

const ICON_SLOT_OPTIONS = ["none", "leading", "trailing"] as const;
type IconSlot = (typeof ICON_SLOT_OPTIONS)[number];

function pick<T>(options: readonly T[]): T {
  return options[Math.floor(Math.random() * options.length)];
}

export function ButtonPlaygroundDemo() {
  const location = useLocation();
  const isZh = !location.pathname.startsWith("/en");

  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [iconSlot, setIconSlot] = useState<IconSlot>("leading");
  const [loading, setLoading] = useState(false);
  const [block, setBlock] = useState(false);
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
    if (block) props.push("block");
    if (active) props.push("active");
    if (disabled) props.push("disabled");
    if (isIconOnly) props.push('aria-label="Approve"');
    const propStr = props.length > 0 ? ` ${props.join(" ")}` : "";
    return isIconOnly
      ? `<Button${propStr}>\n  <Sparkles />\n</Button>`
      : `<Button${propStr}>${label}</Button>`;
  })();

  const shuffle = () => {
    setVariant(pick(VARIANT_OPTIONS));
    setSize(pick(SIZE_OPTIONS));
    setIconSlot(pick(ICON_SLOT_OPTIONS));
    setLoading(Math.random() > 0.85);
    setBlock(Math.random() > 0.85);
    setActive(Math.random() > 0.85);
    setDisabled(Math.random() > 0.9);
  };

  const controls = (
    <PlaygroundPanel onShuffle={shuffle}>
      <PlaySection label="Button" />
      <PlaySelect
        label="variant"
        value={variant}
        options={VARIANT_OPTIONS}
        onChange={(value) => setVariant(value as ButtonVariant)}
      />
      <PlaySelect
        label="size"
        value={size}
        options={SIZE_OPTIONS}
        onChange={(value) => setSize(value as ButtonSize)}
      />
      <PlaySelect
        label="icon"
        value={iconSlot}
        options={ICON_SLOT_OPTIONS}
        disabled={isIconOnly}
        onChange={(value) => setIconSlot(value as IconSlot)}
      />
      <PlayDivider />
      <PlaySection label={isZh ? "状态" : "State"} />
      <PlaySwitch label="loading" checked={loading} onCheckedChange={setLoading} />
      <PlaySwitch label="block" checked={block} onCheckedChange={setBlock} />
      <PlaySwitch label="active" checked={active} onCheckedChange={setActive} />
      <PlaySwitch label="disabled" checked={disabled} onCheckedChange={setDisabled} />
    </PlaygroundPanel>
  );

  return (
    <PlaygroundLayout
      controls={controls}
      preview={
        <DemoBox code={jsxSnippet} minHeightClass="min-h-[280px]">
          <Button
            variant={variant}
            size={size}
            loading={loading}
            block={block}
            active={active}
            disabled={disabled}
            aria-label={isIconOnly ? label : undefined}
            leadingIcon={!isIconOnly && iconSlot === "leading" ? <Sparkles /> : undefined}
            trailingIcon={!isIconOnly && iconSlot === "trailing" ? <ArrowRight /> : undefined}
          >
            {isIconOnly ? <Sparkles /> : label}
          </Button>
        </DemoBox>
      }
    />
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
      <Button loading leadingIcon={<Plus />}>
        With icon
      </Button>
      <Button variant="secondary" loading={loading ? { delay: 200 } : false} onClick={handleClick}>
        {loading ? "Submitting..." : "Click to load (1.5s)"}
      </Button>
      <Button disabled>Disabled</Button>
    </DemoBox>
  );
}

export function ButtonBlockDemo() {
  return (
    <DemoBox code={BLOCK_CODE} className="w-full">
      <div className="flex w-full flex-col gap-3">
        <Button block>Primary Block</Button>
        <Button block variant="secondary">
          Secondary Block
        </Button>
      </div>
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
