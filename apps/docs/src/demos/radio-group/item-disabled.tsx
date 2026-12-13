import { RadioGroup, type RadioOption } from "@palmpay/ui";

const refundOptions: RadioOption[] = [
  { value: "original", label: "原路退回" },
  { value: "balance", label: "退回余额" },
  { value: "offline", label: "线下退款", disabled: true },
];

export default function RadioGroupItemDisabledDemo() {
  return (
    <div className="flex w-fit flex-col items-center">
      {
        // demo-code-start
        <RadioGroup
          defaultValue="original"
          options={refundOptions}
          aria-label="退款方式"
          className="w-fit"
        />
        // demo-code-end
      }
    </div>
  );
}
