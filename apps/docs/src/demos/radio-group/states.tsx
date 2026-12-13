import { RadioGroup, type RadioOption } from "@palmpay/ui";

const settlementOptions: RadioOption[] = [
  { value: "auto", label: "自动结算" },
  { value: "manual", label: "手动结算" },
];

const refundOptions: RadioOption[] = [
  { value: "original", label: "原路退回" },
  { value: "balance", label: "退回余额" },
  { value: "offline", label: "线下退款", disabled: true },
];

const accountOptions: RadioOption[] = [
  { value: "personal", label: "个人账户" },
  { value: "corporate", label: "企业账户" },
];

export default function RadioGroupStatesDemo() {
  return (
    <div className="flex w-fit flex-col items-center gap-6">
      {
        // demo-code-start
        <>
          <div className="flex flex-wrap items-start justify-center gap-8">
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-tertiary">整组禁用</span>
              <RadioGroup
                disabled
                defaultValue="auto"
                options={settlementOptions}
                aria-label="结算方式（已锁定）"
                className="w-fit"
              />
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-tertiary">单项禁用</span>
              <RadioGroup
                defaultValue="original"
                options={refundOptions}
                aria-label="退款方式"
                className="w-fit"
              />
            </div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-tertiary">错误态</span>
            <RadioGroup
              aria-invalid="true"
              defaultValue="personal"
              options={accountOptions}
              aria-label="账户类型"
              className="w-fit"
            />
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
