"use client";

import { Field, Input, Textarea } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Field, Input, Textarea } from "@palmpay/ui";

export function FieldBasicDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field label="商户名称" description="用于结算对账单与发票抬头展示。">
        <Input placeholder="例如：PalmPay Merchant Ltd." />
      </Field>
      <Field label="回调地址" invalid error="请输入合法的 HTTPS URL">
        <Input defaultValue="http://invalid-callback" aria-invalid />
      </Field>
      <Field label="补充说明">
        <Textarea placeholder="选填，最多 200 字" rows={2} />
      </Field>
    </div>
  );
}`;

export function FieldBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-4">
        <Field label="商户名称" description="用于结算对账单与发票抬头展示。">
          <Input placeholder="例如：PalmPay Merchant Ltd." />
        </Field>
        <Field label="回调地址" invalid error="请输入合法的 HTTPS URL">
          <Input defaultValue="http://invalid-callback" aria-invalid />
        </Field>
        <Field label="补充说明">
          <Textarea placeholder="选填，最多 200 字" rows={2} />
        </Field>
      </div>
    </DemoBox>
  );
}
