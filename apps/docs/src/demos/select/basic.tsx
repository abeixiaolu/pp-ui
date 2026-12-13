import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const settlementStatuses = [
  { value: "pending", label: "待审核" },
  { value: "approved", label: "已通过" },
  { value: "rejected", label: "已驳回" },
];

export default function SelectBasicDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={settlementStatuses} defaultValue="pending">
          <SelectTrigger aria-label="结算单状态" className="min-w-48">
            <SelectValue placeholder="请选择结算单状态" />
          </SelectTrigger>
          <SelectContent>
            {settlementStatuses.map((item) => (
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
