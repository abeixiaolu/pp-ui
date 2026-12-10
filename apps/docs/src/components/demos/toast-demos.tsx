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
          title: "Settings saved",
          description: "Settlement rules have been synced to this merchant account.",
        })
      }
    >
      Show notification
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
  { tone: "default", label: "Default", title: "Notification sent" },
  { tone: "success", label: "Success", title: "Settlement statement exported" },
  { tone: "info", label: "Info", title: "System maintenance starts at 02:00" },
  { tone: "warning", label: "Warning", title: "Merchant balance is below the alert threshold" },
  { tone: "error", label: "Error", title: "Callback signature verification failed" },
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
          title: "3 reconciliation records archived",
          description: "Restore them at any time from the archive.",
          tone: "info",
          closable: true,
          shortcut: "⌘Z",
          action: {
            label: "Undo",
            onClick: () =>
              toast.add({
                title: "Reconciliation records restored",
                tone: "success",
              }),
          },
        })
      }
    >
      Show notification with action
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
              title: \`Current position: \${pos}\`,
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
  { tone: "default", label: "Default", title: "Notification sent" },
  { tone: "success", label: "Success", title: "Settlement statement exported" },
  { tone: "info", label: "Info", title: "System maintenance starts at 02:00" },
  { tone: "warning", label: "Warning", title: "Merchant balance is below the alert threshold" },
  { tone: "error", label: "Error", title: "Callback signature verification failed" },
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
          title: "Settings saved",
          description: "Settlement rules have been synced to this merchant account.",
        })
      }
    >
      Show notification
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
          title: "3 reconciliation records archived",
          description: "Restore them at any time from the archive.",
          tone: "info",
          closable: true,
          shortcut: "⌘Z",
          action: {
            label: "Undo",
            onClick: () =>
              toast.add({
                title: "Reconciliation records restored",
                tone: "success",
              }),
          },
        })
      }
    >
      Show notification with action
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
              title: `Current position: ${pos}`,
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
