"use client";

import { Button, Empty } from "@palmpay/ui";
import { Inbox } from "lucide-react";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Button, Empty } from "@palmpay/ui";
import { Inbox } from "lucide-react";

export function EmptyBasicDemo() {
  return (
    <Empty
      icon={<Inbox className="size-8" />}
      title="暂无对账单记录"
      description="当前筛选条件下没有找到匹配的交易流水，你可以调整日期范围或发起新建。"
      action={<Button size="sm">重置筛选</Button>}
    />
  );
}`;

export function EmptyBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Empty
        icon={<Inbox className="size-8" />}
        title="暂无对账单记录"
        description="当前筛选条件下没有找到匹配的交易流水，你可以调整日期范围或发起新建。"
        action={<Button size="sm">重置筛选</Button>}
      />
    </DemoBox>
  );
}
