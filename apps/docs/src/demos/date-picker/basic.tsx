import { DatePicker } from "@palmpay/ui";

const DEC_2026 = new Date(2026, 11, 1);

export default function DatePickerBasicDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      {
        // demo-code-start
        <DatePicker defaultMonth={DEC_2026} placeholder="请选择日期" />
        // demo-code-end
      }
      <p className="text-tertiary text-xs">默认非受控，选择日期后自动关闭浮层。</p>
    </div>
  );
}
