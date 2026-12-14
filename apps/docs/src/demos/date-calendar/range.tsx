import { useState } from "react";
import { DateCalendar } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

export default function DateCalendarRangeDemo() {
  const [range, setRange] = useState<{ from?: Date; to?: Date } | undefined>(() => ({
    from: new Date(2026, 11, 10),
    to: new Date(2026, 11, 20),
  }));

  return (
    <div className="flex flex-col gap-2">
      {
        // demo-code-start
        <DateCalendar
          mode="range"
          selectedRange={range}
          onSelectRange={setRange}
          numberOfMonths={2}
          defaultMonth={DEC_2026}
          className="rounded-md border border-subtle"
        />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">范围模式下可展示双月面板与区间高亮。</p>
    </div>
  );
}
