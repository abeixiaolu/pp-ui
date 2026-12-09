"use client";

import type { ReactNode } from "react";
import { ConfigProvider, Switch } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const STATES_CODE = `import { Switch } from "@palmpay/ui";

export function SwitchStatesDemo() {
  return (
    <>
      <Switch defaultChecked aria-label="On" />
      <Switch aria-label="Off" />
      <Switch defaultChecked disabled aria-label="On disabled" />
      <Switch disabled aria-label="Off disabled" />
    </>
  );
}`;

const SIZES_CODE = `import { Switch } from "@palmpay/ui";

export function SwitchSizesDemo() {
  return (
    <>
      <Switch size="md" defaultChecked aria-label="Medium" />
      <Switch size="sm" defaultChecked aria-label="Small" />
    </>
  );
}`;

const DENSITY_CODE = `import { ConfigProvider, Switch } from "@palmpay/ui";

export function SwitchDensityDemo() {
  return (
    <ConfigProvider density="compact">
      <Switch defaultChecked aria-label="Compact" />
    </ConfigProvider>
  );
}`;

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-10">{children}</div>;
}

export function SwitchStatesDemo() {
  return (
    <DemoBox code={STATES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Switch defaultChecked aria-label="On" />
        <Switch aria-label="Off" />
        <Switch defaultChecked disabled aria-label="On disabled" />
        <Switch disabled aria-label="Off disabled" />
      </Row>
    </DemoBox>
  );
}

export function SwitchSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Row>
        <Switch size="md" defaultChecked aria-label="Medium" />
        <Switch size="sm" defaultChecked aria-label="Small" />
      </Row>
    </DemoBox>
  );
}

export function SwitchDensityDemo() {
  return (
    <DemoBox code={DENSITY_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <ConfigProvider density="compact">
        <Switch defaultChecked aria-label="Compact" />
      </ConfigProvider>
    </DemoBox>
  );
}
