"use client";

import type { ReactNode } from "react";
import { Button, Tooltip, TooltipProvider } from "@palmpay/ui";
import { AlignCenter, AlignLeft, AlignRight, Copy, Download, Search, Trash2 } from "lucide-react";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Button, Tooltip } from "@palmpay/ui";

export function TooltipBasicDemo() {
  return (
    <Tooltip content="复制交易流水号">
      <Button variant="secondary">悬停查看提示</Button>
    </Tooltip>
  );
}`;

const SIDES_CODE = `import { Button, Tooltip } from "@palmpay/ui";

export function TooltipSidesDemo() {
  return (
    <>
      <Tooltip content="顶部提示" side="top">
        <Button variant="secondary">Top</Button>
      </Tooltip>
      <Tooltip content="右侧提示" side="right">
        <Button variant="secondary">Right</Button>
      </Tooltip>
      <Tooltip content="底部提示" side="bottom">
        <Button variant="secondary">Bottom</Button>
      </Tooltip>
      <Tooltip content="左侧提示" side="left">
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
      <Tooltip content="全局搜索" shortcut={["⌘", "K"]}>
        <Button variant="secondary" size="icon-md" aria-label="Search">
          <Search />
        </Button>
      </Tooltip>
      <Tooltip content="复制链接" shortcut="⌘C">
        <Button variant="secondary" size="icon-md" aria-label="Copy">
          <Copy />
        </Button>
      </Tooltip>
      <Tooltip content="导出报表" shortcut={["⌘", "⇧", "E"]}>
        <Button variant="secondary" size="icon-md" aria-label="Export">
          <Download />
        </Button>
      </Tooltip>
    </>
  );
}`;

const GROUP_CODE = `import { Button, Tooltip, TooltipProvider } from "@palmpay/ui";
import { AlignCenter, AlignLeft, AlignRight, Trash2 } from "lucide-react";

export function TooltipGroupDemo() {
  return (
    <TooltipProvider delay={300} closeDelay={0}>
      <div className="inline-flex items-center gap-1 rounded-pp-md border border-solid border-edge-normal bg-container p-1">
        <Tooltip content="左对齐">
          <Button variant="text" size="icon-sm" aria-label="Align left">
            <AlignLeft />
          </Button>
        </Tooltip>
        <Tooltip content="居中对齐">
          <Button variant="text" size="icon-sm" aria-label="Align center">
            <AlignCenter />
          </Button>
        </Tooltip>
        <Tooltip content="右对齐">
          <Button variant="text" size="icon-sm" aria-label="Align right">
            <AlignRight />
          </Button>
        </Tooltip>
        <Tooltip content="删除选中项" shortcut="⌫">
          <Button variant="text" size="icon-sm" aria-label="Delete">
            <Trash2 />
          </Button>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}`;

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-4">{children}</div>;
}

export function TooltipBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Tooltip content="复制交易流水号">
          <Button variant="secondary">悬停查看提示</Button>
        </Tooltip>
      </Row>
    </DemoBox>
  );
}

export function TooltipSidesDemo() {
  return (
    <DemoBox code={SIDES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Tooltip content="顶部提示" side="top">
          <Button variant="secondary">Top</Button>
        </Tooltip>
        <Tooltip content="右侧提示" side="right">
          <Button variant="secondary">Right</Button>
        </Tooltip>
        <Tooltip content="底部提示" side="bottom">
          <Button variant="secondary">Bottom</Button>
        </Tooltip>
        <Tooltip content="左侧提示" side="left">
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
        <Tooltip content="全局搜索" shortcut={["⌘", "K"]}>
          <Button variant="secondary" size="icon-md" aria-label="Search">
            <Search />
          </Button>
        </Tooltip>
        <Tooltip content="复制链接" shortcut="⌘C">
          <Button variant="secondary" size="icon-md" aria-label="Copy">
            <Copy />
          </Button>
        </Tooltip>
        <Tooltip content="导出报表" shortcut={["⌘", "⇧", "E"]}>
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
      <TooltipProvider delay={300} closeDelay={0}>
        <div className="inline-flex items-center gap-1 rounded-pp-md border border-solid border-edge-normal bg-container p-1">
          <Tooltip content="左对齐">
            <Button variant="text" size="icon-sm" aria-label="Align left">
              <AlignLeft />
            </Button>
          </Tooltip>
          <Tooltip content="居中对齐">
            <Button variant="text" size="icon-sm" aria-label="Align center">
              <AlignCenter />
            </Button>
          </Tooltip>
          <Tooltip content="右对齐">
            <Button variant="text" size="icon-sm" aria-label="Align right">
              <AlignRight />
            </Button>
          </Tooltip>
          <Tooltip content="删除选中项" shortcut="⌫">
            <Button variant="text" size="icon-sm" aria-label="Delete">
              <Trash2 />
            </Button>
          </Tooltip>
        </div>
      </TooltipProvider>
    </DemoBox>
  );
}
