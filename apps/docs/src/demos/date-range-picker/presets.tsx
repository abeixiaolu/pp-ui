import { DateRangePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

const PRESETS = [
  {
    label: "最近 7 天",
    value: () => ({ from: new Date(2026, 11, 7), to: new Date(2026, 11, 13) }),
  },
  { label: "本月", value: () => ({ from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) }) },
];

export default function DateRangePickerPresetsDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      {
        // demo-code-start
        <DateRangePicker defaultMonth={DEC_2026} presets={PRESETS} needConfirm />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">
        `needConfirm` 为 true 时，选择预设或区间后需点击「确定」才提交。
      </p>
    </div>
  );
}
