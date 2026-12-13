import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const accountTypes = [
  { value: "corporate", label: "企业对公账户" },
  { value: "personal", label: "个人结算账户" },
];

export default function SelectDisabledDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={accountTypes} defaultValue="corporate" disabled>
          <SelectTrigger aria-label="结算账户类型（已锁定）" className="min-w-48">
            <SelectValue placeholder="请选择账户类型" />
          </SelectTrigger>
          <SelectContent>
            {accountTypes.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        // demo-code-end
      }
      <p className="text-tertiary text-xs">账户已完成实名认证，类型由系统锁定。</p>
    </div>
  );
}
