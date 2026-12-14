import { useState } from "react";
import { DateCalendar } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

export default function DateCalendarSingleDemo() {
  const [value, setValue] = useState<Date | undefined>(() => new Date(2026, 11, 15));

  return (
    <div className="flex flex-col gap-2">
      {
        // demo-code-start
        <DateCalendar
          mode="single"
          selectedDate={value}
          onSelectDate={setValue}
          defaultMonth={DEC_2026}
          className="rounded-md border border-subtle"
        />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">
        当前值：{value ? value.toISOString().slice(0, 10) : "未选择"}
      </p>
    </div>
  );
}
