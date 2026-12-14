import { DatePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);
const MIN_DATE = new Date(2026, 11, 10);
const MAX_DATE = new Date(2026, 11, 20);

function isMidMonth(date: Date) {
  return date.getFullYear() === 2026 && date.getMonth() === 11 && date.getDate() === 15;
}

export default function DatePickerDisabledDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      {
        // demo-code-start
        <DatePicker
          defaultMonth={DEC_2026}
          minDate={MIN_DATE}
          maxDate={MAX_DATE}
          disabledDate={isMidMonth}
          placeholder="仅可选 10–20 日且跳过 15 日"
        />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">`minDate` / `maxDate` 与 `disabledDate` 会合并生效。</p>
    </div>
  );
}
