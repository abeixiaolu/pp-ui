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
      title="No statements yet"
      description="No transactions match your filters. Adjust the date range or create a transaction."
      action={<Button size="sm">Reset filters</Button>}
    />
  );
}`;

export function EmptyBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Empty
        icon={<Inbox className="size-8" />}
        title="No statements yet"
        description="No transactions match your filters. Adjust the date range or create a transaction."
        action={<Button size="sm">Reset filters</Button>}
      />
    </DemoBox>
  );
}
