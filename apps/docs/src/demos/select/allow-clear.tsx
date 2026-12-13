import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const payoutCycles = [
  { value: "t1", label: "T+1 到账" },
  { value: "t7", label: "T+7 到账" },
  { value: "manual", label: "人工结算" },
];

export default function SelectAllowClearDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={payoutCycles} defaultValue="t1">
          <SelectTrigger allowClear aria-label="结算周期" className="min-w-48">
            <SelectValue placeholder="请选择结算周期" />
          </SelectTrigger>
          <SelectContent>
            {payoutCycles.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        // demo-code-end
      }
    </div>
  );
}
