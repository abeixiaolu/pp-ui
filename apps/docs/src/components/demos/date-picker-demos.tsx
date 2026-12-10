"use client";

import { useState } from "react";
import { DatePicker } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { DatePicker } from "@palmpay/ui";

export function DatePickerBasicDemo() {
  const [date, setDate] = useState("2026-12-10");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DatePicker aria-label="结算日期" value={date} onValueChange={setDate} />
      <DatePicker aria-label="填充变体" variant="filled" defaultValue="2026-12-15" />
      <DatePicker aria-label="禁用日期" placeholder="不可选择" disabled />
    </div>
  );
}`;

export function DatePickerBasicDemo() {
  const [date, setDate] = useState("2026-12-10");

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-wrap items-center gap-3">
        <DatePicker aria-label="结算日期" value={date} onValueChange={setDate} />
        <DatePicker aria-label="填充变体" variant="filled" defaultValue="2026-12-15" />
        <DatePicker aria-label="禁用日期" placeholder="不可选择" disabled />
      </div>
    </DemoBox>
  );
}
