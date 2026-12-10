"use client";

import { useState } from "react";
import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@palmpay/ui";

export function DropdownMenuBasicDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-2">
      <DropdownMenu trigger={<Button variant="secondary">更多操作</Button>}>
        <DropdownMenuItem onClick={() => setLastAction("导出 CSV")}>导出 CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLastAction("复制商户号")}>复制商户号</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>冻结账户（无权限）</DropdownMenuItem>
      </DropdownMenu>
      {lastAction ? <span className="text-pp-sm text-assist">上次操作：{lastAction}</span> : null}
    </div>
  );
}`;

export function DropdownMenuBasicDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-center gap-2">
        <DropdownMenu trigger={<Button variant="secondary">更多操作</Button>}>
          <DropdownMenuItem onClick={() => setLastAction("导出 CSV")}>导出 CSV</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setLastAction("复制商户号")}>
            复制商户号
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>冻结账户（无权限）</DropdownMenuItem>
        </DropdownMenu>
        {lastAction ? <span className="text-pp-sm text-assist">上次操作：{lastAction}</span> : null}
      </div>
    </DemoBox>
  );
}
