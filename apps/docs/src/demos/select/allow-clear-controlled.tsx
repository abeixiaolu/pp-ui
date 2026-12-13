import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const channels = [
  { value: "gateway", label: "网关支付" },
  { value: "qr", label: "扫码支付" },
  { value: "transfer", label: "转账汇款" },
];

export default function SelectAllowClearControlledDemo() {
  const [channel, setChannel] = useState<string | null>("gateway");

  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <>
          <Select items={channels} value={channel} onValueChange={(next) => setChannel(next)}>
            <SelectTrigger allowClear aria-label="收款渠道" className="min-w-48">
              <SelectValue placeholder="请选择收款渠道" />
            </SelectTrigger>
            <SelectContent>
              {channels.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-tertiary text-xs">
            当前渠道：{channels.find((item) => item.value === channel)?.label ?? "未选择"}
          </p>
        </>
        // demo-code-end
      }
    </div>
  );
}
