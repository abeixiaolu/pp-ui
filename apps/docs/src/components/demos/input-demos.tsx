"use client";

import type { ReactNode } from "react";
import { ConfigProvider, Input } from "@palmpay/ui";
import { Mail, Search } from "lucide-react";
import { DemoBox } from "../demo-box";

const STATES_CODE = `import { Input } from "@palmpay/ui";

export function InputStatesDemo() {
  return (
    <>
      <Input aria-label="Empty" placeholder="Please enter" />
      <Input aria-label="Filled" defaultValue="Text" />
      <Input aria-label="Disabled" defaultValue="Text" disabled />
    </>
  );
}`;

const SIZES_CODE = `import { Input } from "@palmpay/ui";

export function InputSizesDemo() {
  return (
    <>
      <Input size="lg" aria-label="Large" placeholder="Large" />
      <Input size="md" aria-label="Medium" placeholder="Medium" />
      <Input size="sm" aria-label="Small" placeholder="Small" />
    </>
  );
}`;

const ICONS_CODE = `import { Input } from "@palmpay/ui";
import { Mail, Search } from "lucide-react";

export function InputIconsDemo() {
  return (
    <>
      <Input aria-label="Search" placeholder="Please enter" leadingIcon={<Search />} />
      <Input aria-label="Email" placeholder="Please enter" trailingIcon={<Mail />} />
    </>
  );
}`;

const CLEAR_CODE = `import { Input } from "@palmpay/ui";

export function InputClearDemo() {
  return (
    <>
      <Input aria-label="Clearable" defaultValue="Text" />
      <Input aria-label="Plain" defaultValue="Text" allowClear={false} />
    </>
  );
}`;

const DENSITY_CODE = `import { ConfigProvider, Input } from "@palmpay/ui";

export function InputDensityDemo() {
  return (
    <ConfigProvider density="compact">
      <Input aria-label="Compact" placeholder="Please enter" />
    </ConfigProvider>
  );
}`;

function Stack({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-[400px] flex-col gap-5">{children}</div>;
}

export function InputStatesDemo() {
  return (
    <DemoBox code={STATES_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Input aria-label="Empty" placeholder="Please enter" />
        <Input aria-label="Filled" defaultValue="Text" />
        <Input aria-label="Disabled" defaultValue="Text" disabled />
      </Stack>
    </DemoBox>
  );
}

export function InputSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Input size="lg" aria-label="Large" placeholder="Large" />
        <Input size="md" aria-label="Medium" placeholder="Medium" />
        <Input size="sm" aria-label="Small" placeholder="Small" />
      </Stack>
    </DemoBox>
  );
}

export function InputIconsDemo() {
  return (
    <DemoBox code={ICONS_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Input aria-label="Search" placeholder="Please enter" leadingIcon={<Search />} />
        <Input aria-label="Email" placeholder="Please enter" trailingIcon={<Mail />} />
      </Stack>
    </DemoBox>
  );
}

export function InputClearDemo() {
  return (
    <DemoBox code={CLEAR_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Input aria-label="Clearable" defaultValue="Text" />
        <Input aria-label="Plain" defaultValue="Text" allowClear={false} />
      </Stack>
    </DemoBox>
  );
}

export function InputDensityDemo() {
  return (
    <DemoBox code={DENSITY_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <ConfigProvider density="compact">
          <Input aria-label="Compact" placeholder="Please enter" />
        </ConfigProvider>
      </Stack>
    </DemoBox>
  );
}
