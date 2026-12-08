"use client";

import { useState } from "react";
import { Button, ConfigProvider } from "@palmpay/ui";
import { ArrowRight, Plus, Search, Trash2 } from "lucide-react";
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
