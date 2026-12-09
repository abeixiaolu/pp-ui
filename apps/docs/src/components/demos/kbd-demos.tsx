"use client";

import type { ReactNode } from "react";
import { Button, Kbd, KbdGroup } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Kbd, KbdGroup } from "@palmpay/ui";

export function KbdBasicDemo() {
  return (
    <>
      <Kbd>Esc</Kbd>
      <KbdGroup keys="⌘K" />
      <KbdGroup keys={["Mod", "Shift", "P"]} />
    </>
  );
}`;

const VARIANTS_CODE = `import { KbdGroup } from "@palmpay/ui";

export function KbdVariantsDemo() {
  return (
    <>
      <KbdGroup keys="⌘K" variant="default" />
      <KbdGroup keys="⌘K" variant="subtle" />
      <span className="inline-flex items-center rounded-pp-sm bg-primary px-2.5 py-1.5">
        <KbdGroup keys="⌘K" variant="inverse" />
      </span>
    </>
  );
}`;

const SIZES_CODE = `import { KbdGroup } from "@palmpay/ui";

export function KbdSizesDemo() {
  return (
    <>
      <KbdGroup keys="⌘K" size="sm" />
      <KbdGroup keys="⌘K" size="md" />
    </>
  );
}`;

const BUTTON_CODE = `import { Button } from "@palmpay/ui";

export function KbdButtonDemo() {
  return (
    <>
      <Button shortcut="⌘S">Save</Button>
      <Button variant="secondary" shortcut="⌘K">
        Search
      </Button>
      <Button variant="ghost" shortcut="Esc">
        Cancel
      </Button>
    </>
  );
}`;

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-6">{children}</div>;
}

export function KbdBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Kbd>Esc</Kbd>
        <KbdGroup keys="⌘K" />
        <KbdGroup keys={["Mod", "Shift", "P"]} />
      </Row>
    </DemoBox>
  );
}

export function KbdVariantsDemo() {
  return (
    <DemoBox code={VARIANTS_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <KbdGroup keys="⌘K" variant="default" />
        <KbdGroup keys="⌘K" variant="subtle" />
        <span className="inline-flex items-center rounded-pp-sm bg-primary px-2.5 py-1.5">
          <KbdGroup keys="⌘K" variant="inverse" />
        </span>
      </Row>
    </DemoBox>
  );
}

export function KbdSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <KbdGroup keys="⌘K" size="sm" />
        <KbdGroup keys="⌘K" size="md" />
      </Row>
    </DemoBox>
  );
}

export function KbdButtonDemo() {
  return (
    <DemoBox code={BUTTON_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Button shortcut="⌘S">Save</Button>
        <Button variant="secondary" shortcut="⌘K">
          Search
        </Button>
        <Button variant="ghost" shortcut="Esc">
          Cancel
        </Button>
      </Row>
    </DemoBox>
  );
}
