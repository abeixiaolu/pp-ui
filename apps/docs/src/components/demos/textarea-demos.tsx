"use client";

import { Textarea } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Textarea } from "@palmpay/ui";

export function TextareaBasicDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Textarea placeholder="请输入结算备注信息..." rows={3} />
      <Textarea size="sm" placeholder="紧凑尺寸（sm）" rows={2} />
      <Textarea invalid placeholder="校验失败状态" rows={2} />
      <Textarea disabled placeholder="禁用状态" rows={2} />
    </div>
  );
}`;

export function TextareaBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Textarea placeholder="请输入结算备注信息..." rows={3} />
        <Textarea size="sm" placeholder="紧凑尺寸（sm）" rows={2} />
        <Textarea invalid placeholder="校验失败状态" rows={2} />
        <Textarea disabled placeholder="禁用状态" rows={2} />
      </div>
    </DemoBox>
  );
}
