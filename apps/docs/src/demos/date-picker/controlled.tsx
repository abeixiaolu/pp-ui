import { useState } from "react";
import { DatePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

const PRESETS = [
  { label: "今天", value: () => new Date(2026, 11, 13) },
  { label: "下周五", value: () => new Date(2026, 11, 18) },
];

export default function DatePickerControlledDemo() {
  const [value, setValue] = useState<Date | null>(() => new Date(2026, 11, 13));

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      {
        // demo-code-start
        <DatePicker
          value={value}
          onChange={setValue}
          defaultMonth={DEC_2026}
          showToday
          allowClear
          presets={PRESETS}
          placeholder="请选择日期"
        />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">
        当前值：{value ? value.toISOString().slice(0, 10) : "未选择"}
      </p>
    </div>
  );
}
