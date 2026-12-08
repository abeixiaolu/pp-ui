"use client";

import { useState } from "react";
import { Button, ConfigProvider } from "@palmpay/ui";
import { ArrowRight, Plus, Search, Trash2 } from "lucide-react";
import { DemoBox } from "../demo-box";

export function ButtonVariantsDemo() {
  return (
    <DemoBox>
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
    <DemoBox>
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
    <DemoBox>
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
    <DemoBox>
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
    <DemoBox>
      <ConfigProvider density="compact">
        <Button>Compact Primary</Button>
        <Button variant="secondary">Compact Secondary</Button>
      </ConfigProvider>
    </DemoBox>
  );
}
