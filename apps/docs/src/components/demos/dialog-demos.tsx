"use client";

import { useState, type ReactNode } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  type DialogSize,
} from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
} from "@palmpay/ui";

export function DialogBasicDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>编辑商户信息</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>编辑商户信息</DialogTitle>
          <DialogDescription>修改商户展示名称与结算联系人后点击保存。</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-col gap-3">
            <Input defaultValue="PalmPay Flagship Store" aria-label="Merchant name" />
            <Input defaultValue="ops@palmpay.example" aria-label="Contact email" />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>取消</DialogClose>
          <DialogClose render={<Button />}>保存</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`;

const SIZES_CODE = `import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogSize,
} from "@palmpay/ui";

const SIZES: DialogSize[] = ["sm", "md", "lg", "xl"];

export function DialogSizesDemo() {
  return (
    <>
      {SIZES.map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="secondary" />}>{size.toUpperCase()}</DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>Dialog ({size.toUpperCase()})</DialogTitle>
              <DialogDescription>Current maximum width preset: {size}.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              Dialog width adapts to the viewport while respecting the selected maximum width.
            </DialogBody>
            <DialogFooter>
              <DialogClose render={<Button />}>Close</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </>
  );
}`;

const CONTROLLED_CODE = `import { useState } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@palmpay/ui";

export function DialogControlledDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        打开受控弹窗
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm" showClose={false}>
          <DialogHeader>
            <DialogTitle>确认发起结算？</DialogTitle>
            <DialogDescription>提交后将立即触发 T+0 结算流程，且不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <span className="tabular-nums">结算金额：NGN 1,250,000.00</span>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setOpen(false)}>确认提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}`;

const SIZES: DialogSize[] = ["sm", "md", "lg", "xl"];

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-4">{children}</div>;
}

export function DialogBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Dialog>
        <DialogTrigger render={<Button />}>编辑商户信息</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑商户信息</DialogTitle>
            <DialogDescription>修改商户展示名称与结算联系人后点击保存。</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="flex flex-col gap-3">
              <Input defaultValue="PalmPay Flagship Store" aria-label="Merchant name" />
              <Input defaultValue="ops@palmpay.example" aria-label="Contact email" />
            </div>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>取消</DialogClose>
            <DialogClose render={<Button />}>保存</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DemoBox>
  );
}

export function DialogSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        {SIZES.map((size) => (
          <Dialog key={size}>
            <DialogTrigger render={<Button variant="secondary" />}>
              {size.toUpperCase()}
            </DialogTrigger>
            <DialogContent size={size}>
              <DialogHeader>
                <DialogTitle>Dialog ({size.toUpperCase()})</DialogTitle>
                <DialogDescription>Current maximum width preset: {size}.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                Dialog width adapts to the viewport while respecting the selected maximum width.
              </DialogBody>
              <DialogFooter>
                <DialogClose render={<Button />}>Close</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ))}
      </Row>
    </DemoBox>
  );
}

export function DialogControlledDemo() {
  const [open, setOpen] = useState(false);

  return (
    <DemoBox code={CONTROLLED_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        打开受控弹窗
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm" showClose={false}>
          <DialogHeader>
            <DialogTitle>确认发起结算？</DialogTitle>
            <DialogDescription>提交后将立即触发 T+0 结算流程，且不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <span className="tabular-nums">结算金额：NGN 1,250,000.00</span>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setOpen(false)}>确认提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DemoBox>
  );
}
