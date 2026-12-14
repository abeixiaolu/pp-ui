import { DateRangePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

export default function DateRangePickerBasicDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      {
        // demo-code-start
        <DateRangePicker defaultMonth={DEC_2026} />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">默认双月面板，起点与终点选齐后自动提交并关闭。</p>
    </div>
  );
}
