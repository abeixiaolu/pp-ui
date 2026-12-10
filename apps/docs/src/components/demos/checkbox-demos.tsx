"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Checkbox } from "@palmpay/ui";

export function CheckboxBasicDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Checkbox defaultChecked>已勾选</Checkbox>
      <Checkbox>未勾选</Checkbox>
      <Checkbox indeterminate>半选状态</Checkbox>
      <Checkbox disabled defaultChecked>禁用已选</Checkbox>
    </div>
  );
}`;

const GROUP_CODE = `import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@palmpay/ui";

export function CheckboxGroupDemo() {
  const [value, setValue] = useState<string[]>(["email", "sms"]);

  return (
    <CheckboxGroup value={value} onValueChange={setValue} className="flex-row flex-wrap gap-4">
      <Checkbox value="email">邮件通知</Checkbox>
      <Checkbox value="sms">短信通知</Checkbox>
      <Checkbox value="webhook">Webhook 回调</Checkbox>
    </CheckboxGroup>
  );
}`;

export function CheckboxBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-wrap items-center gap-4">
        <Checkbox defaultChecked>已勾选</Checkbox>
        <Checkbox>未勾选</Checkbox>
        <Checkbox indeterminate>半选状态</Checkbox>
        <Checkbox disabled defaultChecked>
          禁用已选
        </Checkbox>
      </div>
    </DemoBox>
  );
}

export function CheckboxGroupDemo() {
  const [value, setValue] = useState<string[]>(["email", "sms"]);

  return (
    <DemoBox code={GROUP_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-center gap-2">
        <CheckboxGroup value={value} onValueChange={setValue} className="flex-row flex-wrap gap-4">
          <Checkbox value="email">邮件通知</Checkbox>
          <Checkbox value="sms">短信通知</Checkbox>
          <Checkbox value="webhook">Webhook 回调</Checkbox>
        </CheckboxGroup>
        <span className="text-pp-sm text-assist">当前已选：{value.join("、") || "无"}</span>
      </div>
    </DemoBox>
  );
}
