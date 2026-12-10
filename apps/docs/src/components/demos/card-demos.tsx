"use client";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@palmpay/ui";

export function CardBasicDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>今日结算概览</CardTitle>
          <Badge tone="success">已清分</Badge>
        </div>
        <CardDescription>结算批次 #20261210-A · T+1 自动打款</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold text-main pp-tabular-nums">¥ 1,284,920.00</div>
      </CardContent>
      <CardFooter>
        <Button size="sm" variant="secondary">导出明细</Button>
        <Button size="sm">发起打款</Button>
      </CardFooter>
    </Card>
  );
}`;

export function CardBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>今日结算概览</CardTitle>
            <Badge tone="success">已清分</Badge>
          </div>
          <CardDescription>结算批次 #20261210-A · T+1 自动打款</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="pp-tabular-nums text-2xl font-semibold text-main">¥ 1,284,920.00</div>
        </CardContent>
        <CardFooter>
          <Button size="sm" variant="secondary">
            导出明细
          </Button>
          <Button size="sm">发起打款</Button>
        </CardFooter>
      </Card>
    </DemoBox>
  );
}
