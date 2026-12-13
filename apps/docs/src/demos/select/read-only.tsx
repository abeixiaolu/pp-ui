import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const auditScopes = [
  { value: "all", label: "全量交易" },
  { value: "high-risk", label: "仅高风险交易" },
];

export default function SelectReadOnlyDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={auditScopes} defaultValue="high-risk" readOnly>
          <SelectTrigger aria-label="稽核范围（只读）">
            <SelectValue placeholder="请选择稽核范围" />
          </SelectTrigger>
          <SelectContent>
            {auditScopes.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        // demo-code-end
      }
      <p className="text-muted-foreground text-xs">
        稽核范围由风控策略下发，可聚焦查看但不能修改。
      </p>
    </div>
  );
}
