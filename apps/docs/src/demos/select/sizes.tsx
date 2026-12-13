import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const reviewStatuses = [
  { value: "pending", label: "待审核" },
  { value: "approved", label: "已通过" },
];

export default function SelectSizesDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">sm · 24px · 表格筛选</span>
            <Select items={reviewStatuses} defaultValue="pending">
              <SelectTrigger size="sm" aria-label="审核状态（紧凑）" className="min-w-48">
                <SelectValue placeholder="请选择审核状态" />
              </SelectTrigger>
              <SelectContent>
                {reviewStatuses.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">md · 34px · 常规表单</span>
            <Select items={reviewStatuses} defaultValue="pending">
              <SelectTrigger aria-label="审核状态（常规）" className="min-w-48">
                <SelectValue placeholder="请选择审核状态" />
              </SelectTrigger>
              <SelectContent>
                {reviewStatuses.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">lg · 40px · 结算确认</span>
            <Select items={reviewStatuses} defaultValue="approved">
              <SelectTrigger size="lg" aria-label="审核状态（强调）" className="min-w-48">
                <SelectValue placeholder="请选择审核状态" />
              </SelectTrigger>
              <SelectContent>
                {reviewStatuses.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
