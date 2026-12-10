"use client";

import { useState } from "react";
import { Button, Drawer, Field, Input } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { Button, Drawer, Field, Input } from "@palmpay/ui";

export function DrawerBasicDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Drawer
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="secondary">Open drawer</Button>}
        title="Edit settlement account"
        description="Changes will trigger an additional risk review."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Save changes</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Bank name">
            <Input defaultValue="China Merchants Bank, Shenzhen" />
          </Field>
          <Field label="Bank card number">
            <Input defaultValue="6225 **** **** 8821" />
          </Field>
        </div>
      </Drawer>
    </div>
  );
}`;

export function DrawerBasicDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-wrap items-center gap-3">
        <Drawer
          open={open}
          onOpenChange={setOpen}
          trigger={<Button variant="secondary">Open drawer</Button>}
          title="Edit settlement account"
          description="Changes will trigger an additional risk review."
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setOpen(false)}>Save changes</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <Field label="Bank name">
              <Input defaultValue="China Merchants Bank, Shenzhen" />
            </Field>
            <Field label="Bank card number">
              <Input defaultValue="6225 **** **** 8821" />
            </Field>
          </div>
        </Drawer>
      </div>
    </DemoBox>
  );
}
