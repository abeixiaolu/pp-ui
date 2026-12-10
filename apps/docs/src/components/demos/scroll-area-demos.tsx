"use client";

import { useLocation } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { ScrollArea } from "@palmpay/ui";

export function ScrollAreaBasicDemo() {
  return (
    <ScrollArea className="h-48 w-full rounded-pp-md border border-edge-normal">
      <div className="space-y-2 p-4">
        {Array.from({ length: 20 }, (_, i) => (
          <p key={i} className="text-sm text-normal">
            Row {i + 1} — system scrollbar on hover / scroll
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}`;

const HORIZONTAL_CODE = `import { ScrollArea } from "@palmpay/ui";

export function ScrollAreaHorizontalDemo() {
  return (
    <ScrollArea
      orientation="horizontal"
      className="w-full rounded-pp-md border border-edge-normal"
    >
      <div className="flex w-max gap-3 p-4">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className="flex h-20 w-36 shrink-0 items-center justify-center rounded-pp-sm bg-fill-normal text-sm text-normal"
          >
            Card {i + 1}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}`;

const BOTH_CODE = `import { ScrollArea } from "@palmpay/ui";

export function ScrollAreaBothDemo() {
  return (
    <ScrollArea
      orientation="both"
      className="h-48 w-full rounded-pp-md border border-edge-normal"
    >
      <div className="h-[420px] w-[720px] p-4 text-sm text-normal">
        When content overflows both axes, both scrollbars appear.
      </div>
    </ScrollArea>
  );
}`;

const FADE_CODE = `import { ScrollArea } from "@palmpay/ui";

export function ScrollAreaFadeDemo() {
  return (
    <ScrollArea
      className="h-48 w-full rounded-pp-md border border-edge-normal"
      viewportClassName="scroll-fade"
    >
      <div className="space-y-2 p-4">
        {Array.from({ length: 24 }, (_, i) => (
          <p key={i} className="text-sm text-normal">
            Faded-edge content row {i + 1}
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}`;

function useDemoLocale() {
  const { pathname } = useLocation();
  return pathname.includes("/en/") ? "en" : "zh";
}

export function ScrollAreaBasicDemo() {
  const locale = useDemoLocale();
  return (
    <DemoBox code={BASIC_CODE} locale={locale}>
      <ScrollArea className="h-48 w-full rounded-pp-md border border-edge-normal">
        <div className="space-y-2 p-4">
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i} className="text-sm text-normal">
              {`Row ${i + 1} — system scrollbar on hover / scroll`}
            </p>
          ))}
        </div>
      </ScrollArea>
    </DemoBox>
  );
}

export function ScrollAreaHorizontalDemo() {
  const locale = useDemoLocale();
  return (
    <DemoBox code={HORIZONTAL_CODE} locale={locale}>
      <ScrollArea
        orientation="horizontal"
        className="w-full rounded-pp-md border border-edge-normal"
      >
        <div className="flex w-max gap-3 p-4">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="flex h-20 w-36 shrink-0 items-center justify-center rounded-pp-sm bg-fill-normal text-sm text-normal"
            >
              Card {i + 1}
            </div>
          ))}
        </div>
      </ScrollArea>
    </DemoBox>
  );
}

export function ScrollAreaBothDemo() {
  const locale = useDemoLocale();
  return (
    <DemoBox code={BOTH_CODE} locale={locale}>
      <ScrollArea
        orientation="both"
        className="h-48 w-full rounded-pp-md border border-edge-normal"
      >
        <div className="h-[420px] w-[720px] p-4 text-sm text-normal">
          When content overflows both axes, both scrollbars appear.
        </div>
      </ScrollArea>
    </DemoBox>
  );
}

export function ScrollAreaFadeDemo() {
  const locale = useDemoLocale();
  return (
    <DemoBox code={FADE_CODE} locale={locale}>
      <ScrollArea
        className="h-48 w-full rounded-pp-md border border-edge-normal"
        viewportClassName="scroll-fade"
      >
        <div className="space-y-2 p-4">
          {Array.from({ length: 24 }, (_, i) => (
            <p key={i} className="text-sm text-normal">
              {`Faded-edge content row ${i + 1}`}
            </p>
          ))}
        </div>
      </ScrollArea>
    </DemoBox>
  );
}
