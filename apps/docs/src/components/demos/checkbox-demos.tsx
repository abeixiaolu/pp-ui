"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Checkbox } from "@palmpay/ui";

export function CheckboxBasicDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Checkbox defaultChecked>Checked</Checkbox>
      <Checkbox>Unchecked</Checkbox>
      <Checkbox indeterminate>Partially checked</Checkbox>
      <Checkbox disabled defaultChecked>Checked and disabled</Checkbox>
    </div>
  );
}`;

const GROUP_CODE = `import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@palmpay/ui";

export function CheckboxGroupDemo() {
  const [value, setValue] = useState<string[]>(["email", "sms"]);

  return (
    <CheckboxGroup value={value} onValueChange={setValue} className="flex-row flex-wrap gap-4">
      <Checkbox value="email">Email notifications</Checkbox>
      <Checkbox value="sms">SMS notifications</Checkbox>
      <Checkbox value="webhook">Webhook</Checkbox>
    </CheckboxGroup>
  );
}`;

export function CheckboxBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-wrap items-center gap-4">
        <Checkbox defaultChecked>Checked</Checkbox>
        <Checkbox>Unchecked</Checkbox>
        <Checkbox indeterminate>Partially checked</Checkbox>
        <Checkbox disabled defaultChecked>
          Checked and disabled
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
          <Checkbox value="email">Email notifications</Checkbox>
          <Checkbox value="sms">SMS notifications</Checkbox>
          <Checkbox value="webhook">Webhook</Checkbox>
        </CheckboxGroup>
        <span className="text-pp-sm text-assist">Selected: {value.join(", ") || "None"}</span>
      </div>
    </DemoBox>
  );
}
