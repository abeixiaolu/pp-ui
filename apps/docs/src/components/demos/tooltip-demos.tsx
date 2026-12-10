"use client";

import type { ReactNode } from "react";
import { Button, Tooltip, TooltipGroup } from "@palmpay/ui";
import { AlignCenter, AlignLeft, AlignRight, Copy, Download, Search, Trash2 } from "lucide-react";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Button, Tooltip } from "@palmpay/ui";

export function TooltipBasicDemo() {
  return (
    <Tooltip content="Copy transaction ID">
      <Button variant="secondary">Hover for details</Button>
    </Tooltip>
  );
}`;

const SIDES_CODE = `import { Button, Tooltip } from "@palmpay/ui";

export function TooltipSidesDemo() {
  return (
    <>
      <Tooltip content="Top tooltip" side="top">
        <Button variant="secondary">Top</Button>
      </Tooltip>
      <Tooltip content="Right tooltip" side="right">
        <Button variant="secondary">Right</Button>
      </Tooltip>
      <Tooltip content="Bottom tooltip" side="bottom">
        <Button variant="secondary">Bottom</Button>
      </Tooltip>
      <Tooltip content="Left tooltip" side="left">
        <Button variant="secondary">Left</Button>
      </Tooltip>
    </>
  );
}`;

const SHORTCUT_CODE = `import { Button, Tooltip } from "@palmpay/ui";
import { Copy, Download, Search } from "lucide-react";

export function TooltipShortcutDemo() {
  return (
    <>
      <Tooltip content="Global search" shortcut={["⌘", "K"]}>
        <Button variant="secondary" size="icon-md" aria-label="Search">
          <Search />
        </Button>
      </Tooltip>
      <Tooltip content="Copy link" shortcut="⌘C">
        <Button variant="secondary" size="icon-md" aria-label="Copy">
          <Copy />
        </Button>
      </Tooltip>
      <Tooltip content="Export report" shortcut={["⌘", "⇧", "E"]}>
        <Button variant="secondary" size="icon-md" aria-label="Export">
          <Download />
        </Button>
      </Tooltip>
    </>
  );
}`;

const GROUP_CODE = `import { Button, Tooltip, TooltipGroup } from "@palmpay/ui";
import { AlignCenter, AlignLeft, AlignRight, Trash2 } from "lucide-react";

export function TooltipGroupDemo() {
  return (
    <TooltipGroup>
      <div className="inline-flex items-center gap-1 rounded-pp-md border border-solid border-edge-normal bg-container p-1">
        <Tooltip content="Align left">
          <Button variant="text" size="icon-sm" aria-label="Align left">
            <AlignLeft />
          </Button>
        </Tooltip>
        <Tooltip content="Align center">
          <Button variant="text" size="icon-sm" aria-label="Align center">
            <AlignCenter />
          </Button>
        </Tooltip>
        <Tooltip content="Align right">
          <Button variant="text" size="icon-sm" aria-label="Align right">
            <AlignRight />
          </Button>
        </Tooltip>
        <Tooltip content="Delete selected items" shortcut="⌫">
          <Button variant="text" size="icon-sm" aria-label="Delete">
            <Trash2 />
          </Button>
        </Tooltip>
      </div>
    </TooltipGroup>
  );
}`;

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-4">{children}</div>;
}

export function TooltipBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Tooltip content="Copy transaction ID">
          <Button variant="secondary">Hover for details</Button>
        </Tooltip>
      </Row>
    </DemoBox>
  );
}

export function TooltipSidesDemo() {
  return (
    <DemoBox code={SIDES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Tooltip content="Top tooltip" side="top">
          <Button variant="secondary">Top</Button>
        </Tooltip>
        <Tooltip content="Right tooltip" side="right">
          <Button variant="secondary">Right</Button>
        </Tooltip>
        <Tooltip content="Bottom tooltip" side="bottom">
          <Button variant="secondary">Bottom</Button>
        </Tooltip>
        <Tooltip content="Left tooltip" side="left">
          <Button variant="secondary">Left</Button>
        </Tooltip>
      </Row>
    </DemoBox>
  );
}

export function TooltipShortcutDemo() {
  return (
    <DemoBox code={SHORTCUT_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Tooltip content="Global search" shortcut={["⌘", "K"]}>
          <Button variant="secondary" size="icon-md" aria-label="Search">
            <Search />
          </Button>
        </Tooltip>
        <Tooltip content="Copy link" shortcut="⌘C">
          <Button variant="secondary" size="icon-md" aria-label="Copy">
            <Copy />
          </Button>
        </Tooltip>
        <Tooltip content="Export report" shortcut={["⌘", "⇧", "E"]}>
          <Button variant="secondary" size="icon-md" aria-label="Export">
            <Download />
          </Button>
        </Tooltip>
      </Row>
    </DemoBox>
  );
}

export function TooltipGroupDemo() {
  return (
    <DemoBox code={GROUP_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <TooltipGroup>
        <div className="inline-flex items-center gap-1 rounded-pp-md border border-solid border-edge-normal bg-container p-1">
          <Tooltip content="Align left">
            <Button variant="text" size="icon-sm" aria-label="Align left">
              <AlignLeft />
            </Button>
          </Tooltip>
          <Tooltip content="Align center">
            <Button variant="text" size="icon-sm" aria-label="Align center">
              <AlignCenter />
            </Button>
          </Tooltip>
          <Tooltip content="Align right">
            <Button variant="text" size="icon-sm" aria-label="Align right">
              <AlignRight />
            </Button>
          </Tooltip>
          <Tooltip content="Delete selected items" shortcut="⌫">
            <Button variant="text" size="icon-sm" aria-label="Delete">
              <Trash2 />
            </Button>
          </Tooltip>
        </div>
      </TooltipGroup>
    </DemoBox>
  );
}
