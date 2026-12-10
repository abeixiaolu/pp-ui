"use client";

import { Field, Input, Textarea } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Field, Input, Textarea } from "@palmpay/ui";

export function FieldBasicDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field label="Merchant name" description="This name appears on settlement statements and invoices.">
        <Input placeholder="e.g. PalmPay Merchant Ltd." />
      </Field>
      <Field label="Callback URL" invalid error="Enter a valid HTTPS URL">
        <Input defaultValue="http://invalid-callback" aria-invalid />
      </Field>
      <Field label="Additional notes">
        <Textarea placeholder="Optional, up to 200 characters" rows={2} />
      </Field>
    </div>
  );
}`;

export function FieldBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-4">
        <Field
          label="Merchant name"
          description="This name appears on settlement statements and invoices."
        >
          <Input placeholder="e.g. PalmPay Merchant Ltd." />
        </Field>
        <Field label="Callback URL" invalid error="Enter a valid HTTPS URL">
          <Input defaultValue="http://invalid-callback" aria-invalid />
        </Field>
        <Field label="Additional notes">
          <Textarea placeholder="Optional, up to 200 characters" rows={2} />
        </Field>
      </div>
    </DemoBox>
  );
}
