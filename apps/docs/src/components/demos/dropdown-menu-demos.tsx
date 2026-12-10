"use client";

import { useState } from "react";
import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@palmpay/ui";

export function DropdownMenuBasicDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-2">
      <DropdownMenu trigger={<Button variant="secondary">More actions</Button>}>
        <DropdownMenuItem onClick={() => setLastAction("Export CSV")}>Export CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLastAction("Copy merchant ID")}>Copy merchant ID</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Freeze account (permission required)</DropdownMenuItem>
      </DropdownMenu>
      {lastAction ? <span className="text-pp-sm text-assist">Last action: {lastAction}</span> : null}
    </div>
  );
}`;

export function DropdownMenuBasicDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-center gap-2">
        <DropdownMenu trigger={<Button variant="secondary">More actions</Button>}>
          <DropdownMenuItem onClick={() => setLastAction("Export CSV")}>
            Export CSV
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setLastAction("Copy merchant ID")}>
            Copy merchant ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>Freeze account (permission required)</DropdownMenuItem>
        </DropdownMenu>
        {lastAction ? (
          <span className="text-pp-sm text-assist">Last action: {lastAction}</span>
        ) : null}
      </div>
    </DemoBox>
  );
}
