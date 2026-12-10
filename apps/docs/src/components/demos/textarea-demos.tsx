"use client";

import { ConfigProvider, Textarea } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const STATES_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaStatesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea placeholder="Default outline" rows={3} />
      <Textarea variant="filled" placeholder="Filled variant" rows={2} />
      <Textarea variant="borderless" placeholder="Borderless variant" rows={2} />
      <Textarea invalid placeholder="Validation failed" rows={2} />
      <Textarea disabled placeholder="Disabled" rows={2} />
    </div>
  );
}`;

export function TextareaStatesDemo() {
  return (
    <DemoBox code={STATES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea placeholder="Default outline" rows={3} />
        <Textarea variant="filled" placeholder="Filled variant" rows={2} />
        <Textarea variant="borderless" placeholder="Borderless variant" rows={2} />
        <Textarea invalid placeholder="Validation failed" rows={2} />
        <Textarea disabled placeholder="Disabled" rows={2} />
      </div>
    </DemoBox>
  );
}

const SIZES_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaSizesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea size="sm" placeholder="Small size (sm)" />
      <Textarea size="md" placeholder="Default size (md)" />
      <Textarea size="lg" placeholder="Large size (lg)" />
    </div>
  );
}`;

export function TextareaSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea size="sm" placeholder="Small size (sm)" />
        <Textarea size="md" placeholder="Default size (md)" />
        <Textarea size="lg" placeholder="Large size (lg)" />
      </div>
    </DemoBox>
  );
}

const RESIZE_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaResizeDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea resize="vertical" placeholder="Vertical resize (default)" rows={2} />
      <Textarea resize="none" placeholder="Resizing disabled" rows={2} />
      <Textarea resize="both" placeholder="Resize in both directions" rows={2} />
    </div>
  );
}`;

export function TextareaResizeDemo() {
  return (
    <DemoBox code={RESIZE_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea resize="vertical" placeholder="Vertical resize (default)" rows={2} />
        <Textarea resize="none" placeholder="Resizing disabled" rows={2} />
        <Textarea resize="both" placeholder="Resize in both directions" rows={2} />
      </div>
    </DemoBox>
  );
}

const DENSITY_CODE = `import { ConfigProvider, Textarea } from "@palmpay/ui";

export function TextareaDensityDemo() {
  return (
    <ConfigProvider density="compact">
      <div className="w-full max-w-md">
        <Textarea placeholder="Compact density (sm)" rows={2} />
      </div>
    </ConfigProvider>
  );
}`;

export function TextareaDensityDemo() {
  return (
    <DemoBox code={DENSITY_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <ConfigProvider density="compact">
        <div className="w-full max-w-md">
          <Textarea placeholder="Compact density (sm)" rows={2} />
        </div>
      </ConfigProvider>
    </DemoBox>
  );
}
