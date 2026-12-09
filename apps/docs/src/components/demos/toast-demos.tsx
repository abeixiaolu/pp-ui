"use client";

import { useState, type ReactNode } from "react";
import { Button, Toaster, useToast, type ToastPosition, type ToastTone } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Button, Toaster, useToast } from "@palmpay/ui";

function BasicTrigger() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.add({
          title: "已保存配置",
          description: "结算规则已同步至当前商户账号。",
        })
      }
    >
      触发提示
    </Button>
  );
}

export function ToastBasicDemo() {
  return (
    <Toaster>
      <BasicTrigger />
    </Toaster>
  );
}`;

const TONES_CODE = `import { Button, Toaster, useToast, type ToastTone } from "@palmpay/ui";

const TONES: { tone: ToastTone; label: string; title: string }[] = [
  { tone: "default", label: "Default", title: "通知已发送" },
  { tone: "success", label: "Success", title: "结算单导出成功" },
  { tone: "info", label: "Info", title: "系统将于今晚 02:00 维护" },
  { tone: "warning", label: "Warning", title: "商户余额低于预警阈值" },
  { tone: "error", label: "Error", title: "回调签名校验失败" },
];

function ToneTriggers() {
  const toast = useToast();
  return (
    <>
      {TONES.map((item) => (
        <Button
          key={item.tone}
          variant="secondary"
          onClick={() => toast.add({ title: item.title, tone: item.tone })}
        >
          {item.label}
        </Button>
      ))}
    </>
  );
}`;

const ACTION_CODE = `import { Button, Toaster, useToast } from "@palmpay/ui";

function ActionTrigger() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.add({
          title: "已归档 3 条对账记录",
          description: "可在归档列表中随时恢复。",
          tone: "info",
          closable: true,
          shortcut: "⌘Z",
          action: {
            label: "撤销",
            onClick: () =>
              toast.add({
                title: "已恢复对账记录",
                tone: "success",
              }),
          },
        })
      }
    >
      带操作与快捷键
    </Button>
  );
}`;

const POSITION_CODE = `import { useState } from "react";
import { Button, Toaster, useToast, type ToastPosition } from "@palmpay/ui";

const POSITIONS: ToastPosition[] = [
  "bottom-center",
  "bottom-right",
  "top-center",
  "top-right",
];

function PositionControls({
  position,
  onSelect,
}: {
  position: ToastPosition;
  onSelect: (next: ToastPosition) => void;
}) {
  const toast = useToast();
  return (
    <>
      {POSITIONS.map((pos) => (
        <Button
          key={pos}
          variant={position === pos ? "primary" : "secondary"}
          onClick={() => {
            onSelect(pos);
            toast.add({
              title: \`当前停靠位置：\${pos}\`,
              tone: "success",
              closable: true,
            });
          }}
        >
          {pos}
        </Button>
      ))}
    </>
  );
}`;

const TONES: { tone: ToastTone; label: string; title: string }[] = [
  { tone: "default", label: "Default", title: "通知已发送" },
  { tone: "success", label: "Success", title: "结算单导出成功" },
  { tone: "info", label: "Info", title: "系统将于今晚 02:00 维护" },
  { tone: "warning", label: "Warning", title: "商户余额低于预警阈值" },
  { tone: "error", label: "Error", title: "回调签名校验失败" },
];

const POSITIONS: ToastPosition[] = ["bottom-center", "bottom-right", "top-center", "top-right"];

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>;
}

function BasicTrigger() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.add({
          title: "已保存配置",
          description: "结算规则已同步至当前商户账号。",
        })
      }
    >
      触发提示
    </Button>
  );
}

export function ToastBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Toaster>
        <Row>
          <BasicTrigger />
        </Row>
      </Toaster>
    </DemoBox>
  );
}

function ToneTriggers() {
  const toast = useToast();
  return (
    <Row>
      {TONES.map((item) => (
        <Button
          key={item.tone}
          variant="secondary"
          onClick={() => toast.add({ title: item.title, tone: item.tone })}
        >
          {item.label}
        </Button>
      ))}
    </Row>
  );
}

export function ToastTonesDemo() {
  return (
    <DemoBox code={TONES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Toaster>
        <ToneTriggers />
      </Toaster>
    </DemoBox>
  );
}

function ActionTrigger() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.add({
          title: "已归档 3 条对账记录",
          description: "可在归档列表中随时恢复。",
          tone: "info",
          closable: true,
          shortcut: "⌘Z",
          action: {
            label: "撤销",
            onClick: () =>
              toast.add({
                title: "已恢复对账记录",
                tone: "success",
              }),
          },
        })
      }
    >
      带操作与快捷键
    </Button>
  );
}

export function ToastActionDemo() {
  return (
    <DemoBox code={ACTION_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Toaster>
        <Row>
          <ActionTrigger />
        </Row>
      </Toaster>
    </DemoBox>
  );
}

function PositionControls({
  position,
  onSelect,
}: {
  position: ToastPosition;
  onSelect: (next: ToastPosition) => void;
}) {
  const toast = useToast();
  return (
    <Row>
      {POSITIONS.map((pos) => (
        <Button
          key={pos}
          variant={position === pos ? "primary" : "secondary"}
          onClick={() => {
            onSelect(pos);
            toast.add({
              title: `当前停靠位置：${pos}`,
              tone: "success",
              closable: true,
            });
          }}
        >
          {pos}
        </Button>
      ))}
    </Row>
  );
}

export function ToastPositionDemo() {
  const [position, setPosition] = useState<ToastPosition>("bottom-center");
  return (
    <DemoBox code={POSITION_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Toaster position={position}>
        <PositionControls position={position} onSelect={setPosition} />
      </Toaster>
    </DemoBox>
  );
}
