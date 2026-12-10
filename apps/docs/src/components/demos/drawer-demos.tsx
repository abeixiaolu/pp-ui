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
        trigger={<Button variant="secondary">打开右侧抽屉</Button>}
        title="编辑结算账户"
        description="修改后将触发风控二次复核。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={() => setOpen(false)}>保存变更</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="开户银行">
            <Input defaultValue="招商银行深圳分行" />
          </Field>
          <Field label="银行卡号">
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
          trigger={<Button variant="secondary">打开右侧抽屉</Button>}
          title="编辑结算账户"
          description="修改后将触发风控二次复核。"
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button onClick={() => setOpen(false)}>保存变更</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <Field label="开户银行">
              <Input defaultValue="招商银行深圳分行" />
            </Field>
            <Field label="银行卡号">
              <Input defaultValue="6225 **** **** 8821" />
            </Field>
          </div>
        </Drawer>
      </div>
    </DemoBox>
  );
}
