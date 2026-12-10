"use client";

import { ConfigProvider, Textarea } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const STATES_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaStatesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea placeholder="默认描边（outline）" rows={3} />
      <Textarea variant="filled" placeholder="填充变体（filled）" rows={2} />
      <Textarea variant="borderless" placeholder="无边框变体（borderless）" rows={2} />
      <Textarea invalid placeholder="校验失败状态" rows={2} />
      <Textarea disabled placeholder="禁用状态" rows={2} />
    </div>
  );
}`;

export function TextareaStatesDemo() {
  return (
    <DemoBox code={STATES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea placeholder="默认描边（outline）" rows={3} />
        <Textarea variant="filled" placeholder="填充变体（filled）" rows={2} />
        <Textarea variant="borderless" placeholder="无边框变体（borderless）" rows={2} />
        <Textarea invalid placeholder="校验失败状态" rows={2} />
        <Textarea disabled placeholder="禁用状态" rows={2} />
      </div>
    </DemoBox>
  );
}

const SIZES_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaSizesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea size="sm" placeholder="紧凑尺寸（sm）" />
      <Textarea size="md" placeholder="默认尺寸（md）" />
      <Textarea size="lg" placeholder="宽松尺寸（lg）" />
    </div>
  );
}`;

export function TextareaSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea size="sm" placeholder="紧凑尺寸（sm）" />
        <Textarea size="md" placeholder="默认尺寸（md）" />
        <Textarea size="lg" placeholder="宽松尺寸（lg）" />
      </div>
    </DemoBox>
  );
}

const RESIZE_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaResizeDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea resize="vertical" placeholder="仅垂直缩放（默认）" rows={2} />
      <Textarea resize="none" placeholder="禁止拖拽缩放（none）" rows={2} />
      <Textarea resize="both" placeholder="允许双向缩放（both）" rows={2} />
    </div>
  );
}`;

export function TextareaResizeDemo() {
  return (
    <DemoBox code={RESIZE_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea resize="vertical" placeholder="仅垂直缩放（默认）" rows={2} />
        <Textarea resize="none" placeholder="禁止拖拽缩放（none）" rows={2} />
        <Textarea resize="both" placeholder="允许双向缩放（both）" rows={2} />
      </div>
    </DemoBox>
  );
}

const DENSITY_CODE = `import { ConfigProvider, Textarea } from "@palmpay/ui";

export function TextareaDensityDemo() {
  return (
    <ConfigProvider density="compact">
      <div className="w-full max-w-md">
        <Textarea placeholder="自动跟随 compact 密度（sm）" rows={2} />
      </div>
    </ConfigProvider>
  );
}`;

export function TextareaDensityDemo() {
  return (
    <DemoBox code={DENSITY_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <ConfigProvider density="compact">
        <div className="w-full max-w-md">
          <Textarea placeholder="自动跟随 compact 密度（sm）" rows={2} />
        </div>
      </ConfigProvider>
    </DemoBox>
  );
}
