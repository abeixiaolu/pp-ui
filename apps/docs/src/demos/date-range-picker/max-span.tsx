import { DateRangePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

export default function DateRangePickerMaxSpanDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      {
        // demo-code-start
        <DateRangePicker defaultMonth={DEC_2026} maxSpanDays={7} />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">选定起点后，超出前后 7 天的日期会被动态禁用。</p>
    </div>
  );
}
