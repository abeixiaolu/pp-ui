import { useState } from "react";
import { Input } from "@palmpay/ui";

export default function InputAllowClearControlledDemo() {
  const [value, setValue] = useState("受控内容");

  return (
    <div className="w-72 space-y-2">
      {
        // demo-code-start
        <>
          <Input
            allowClear
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="输入后可清除"
          />
          <p className="text-xs text-muted-foreground">当前值：{value || "（空）"}</p>
        </>
        // demo-code-end
      }
    </div>
  );
}
