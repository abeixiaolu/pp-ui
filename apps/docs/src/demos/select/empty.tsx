import { Select, SelectContent, SelectEmpty, SelectTrigger, SelectValue } from "@palmpay/ui";

export default function SelectEmptyDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select>
          <SelectTrigger aria-label="待分配服务商" className="min-w-48">
            <SelectValue placeholder="暂无可用服务商" />
          </SelectTrigger>
          <SelectContent>
            <SelectEmpty />
          </SelectContent>
        </Select>
        // demo-code-end
      }
      <p className="text-tertiary text-xs">
        当前区域尚未配置服务商，请先在服务商管理中完成入驻审核。
      </p>
    </div>
  );
}
