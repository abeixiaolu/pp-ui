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
      <DatePicker aria-label="Settlement date" value={date} onValueChange={setDate} />
      <DatePicker aria-label="Filled" variant="filled" defaultValue="2026-12-15" />
      <DatePicker aria-label="Disabled dates" placeholder="Unavailable" disabled />
    </div>
  );
}`;

export function DatePickerBasicDemo() {
  const [date, setDate] = useState("2026-12-10");

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-wrap items-center gap-3">
        <DatePicker aria-label="Settlement date" value={date} onValueChange={setDate} />
        <DatePicker aria-label="Filled" variant="filled" defaultValue="2026-12-15" />
        <DatePicker aria-label="Disabled dates" placeholder="Unavailable" disabled />
      </div>
    </DemoBox>
  );
}
