import { DatePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

export default function DatePickerManualInputDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      {
        // demo-code-start
        <DatePicker
          format="yyyy-MM-dd"
          allowInput
          defaultMonth={DEC_2026}
          placeholder="输入 2026-12-13 或 20261213"
        />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">
        失焦时解析输入；非法或命中禁用规则会回退到上一次有效值。
      </p>
    </div>
  );
}
