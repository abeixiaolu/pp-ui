"use client";

import { ConfigProvider, Tabs, TabsList, TabsPanel, TabsTrigger } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const VARIANTS_CODE = `import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@palmpay/ui";

export function TabsVariantsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Tabs defaultValue="overview" variant="pill">
        <TabsList aria-label="Account sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settlement">Settlement</TabsTrigger>
          <TabsTrigger value="audit" disabled>
            Audit
          </TabsTrigger>
        </TabsList>
        <TabsPanel value="overview" className="text-pp-md text-normal">
          Account balance and settlement overview.
        </TabsPanel>
        <TabsPanel value="settlement" className="text-pp-md text-normal">
          Recent payout batches and settlement schedules.
        </TabsPanel>
      </Tabs>

      <Tabs defaultValue="daily" variant="line">
        <TabsList aria-label="Report periods">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>
        <TabsPanel value="daily" className="text-pp-md text-normal">
          Daily transaction volume and success rate.
        </TabsPanel>
        <TabsPanel value="weekly" className="text-pp-md text-normal">
          Weekly aggregated settlement metrics.
        </TabsPanel>
        <TabsPanel value="monthly" className="text-pp-md text-normal">
          Monthly financial reconciliation report.
        </TabsPanel>
      </Tabs>
    </div>
  );
}`;

const SIZES_CODE = `import { Tabs, TabsList, TabsTrigger } from "@palmpay/ui";

export function TabsSizesDemo() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Tabs defaultValue="a" size="lg">
        <TabsList aria-label="Large tabs">
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsTrigger value="b">Transactions</TabsTrigger>
          <TabsTrigger value="c">Settings</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="a" size="md">
        <TabsList aria-label="Medium tabs">
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsTrigger value="b">Transactions</TabsTrigger>
          <TabsTrigger value="c">Settings</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="a" size="sm">
        <TabsList aria-label="Small tabs">
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsTrigger value="b">Transactions</TabsTrigger>
          <TabsTrigger value="c">Settings</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}`;

const ORIENTATION_CODE = `import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@palmpay/ui";

export function TabsOrientationDemo() {
  return (
    <Tabs defaultValue="general" variant="line" orientation="vertical" className="w-full max-w-md">
      <TabsList aria-label="Workspace settings">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
      </TabsList>
      <TabsPanel value="general" className="text-pp-md text-normal">
        Configure merchant display name, timezone, and default currency.
      </TabsPanel>
      <TabsPanel value="security" className="text-pp-md text-normal">
        Manage API signing keys, IP allowlists, and role permissions.
      </TabsPanel>
      <TabsPanel value="webhooks" className="text-pp-md text-normal">
        Inspect webhook endpoints and delivery retry policies.
      </TabsPanel>
    </Tabs>
  );
}`;

const DENSITY_CODE = `import { ConfigProvider, Tabs, TabsList, TabsTrigger } from "@palmpay/ui";

export function TabsDensityDemo() {
  return (
    <ConfigProvider density="compact">
      <Tabs defaultValue="overview">
        <TabsList aria-label="Compact tabs">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settlement">Settlement</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>
      </Tabs>
    </ConfigProvider>
  );
}`;

export function TabsVariantsDemo() {
  return (
    <DemoBox code={VARIANTS_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Tabs defaultValue="overview" variant="pill">
          <TabsList aria-label="Account sections">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="settlement">Settlement</TabsTrigger>
            <TabsTrigger value="audit" disabled>
              Audit
            </TabsTrigger>
          </TabsList>
          <TabsPanel value="overview" className="text-pp-md text-normal">
            Account balance and settlement overview.
          </TabsPanel>
          <TabsPanel value="settlement" className="text-pp-md text-normal">
            Recent payout batches and settlement schedules.
          </TabsPanel>
        </Tabs>

        <Tabs defaultValue="daily" variant="line">
          <TabsList aria-label="Report periods">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
          <TabsPanel value="daily" className="text-pp-md text-normal">
            Daily transaction volume and success rate.
          </TabsPanel>
          <TabsPanel value="weekly" className="text-pp-md text-normal">
            Weekly aggregated settlement metrics.
          </TabsPanel>
          <TabsPanel value="monthly" className="text-pp-md text-normal">
            Monthly financial reconciliation report.
          </TabsPanel>
        </Tabs>
      </div>
    </DemoBox>
  );
}

export function TabsSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-start gap-4">
        <Tabs defaultValue="a" size="lg">
          <TabsList aria-label="Large tabs">
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Transactions</TabsTrigger>
            <TabsTrigger value="c">Settings</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs defaultValue="a" size="md">
          <TabsList aria-label="Medium tabs">
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Transactions</TabsTrigger>
            <TabsTrigger value="c">Settings</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs defaultValue="a" size="sm">
          <TabsList aria-label="Small tabs">
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Transactions</TabsTrigger>
            <TabsTrigger value="c">Settings</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </DemoBox>
  );
}

export function TabsOrientationDemo() {
  return (
    <DemoBox code={ORIENTATION_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Tabs
        defaultValue="general"
        variant="line"
        orientation="vertical"
        className="w-full max-w-md"
      >
        <TabsList aria-label="Workspace settings">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
        </TabsList>
        <TabsPanel value="general" className="text-pp-md text-normal">
          Configure merchant display name, timezone, and default currency.
        </TabsPanel>
        <TabsPanel value="security" className="text-pp-md text-normal">
          Manage API signing keys, IP allowlists, and role permissions.
        </TabsPanel>
        <TabsPanel value="webhooks" className="text-pp-md text-normal">
          Inspect webhook endpoints and delivery retry policies.
        </TabsPanel>
      </Tabs>
    </DemoBox>
  );
}

export function TabsDensityDemo() {
  return (
    <DemoBox code={DENSITY_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <ConfigProvider density="compact">
        <Tabs defaultValue="overview">
          <TabsList aria-label="Compact tabs">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="settlement">Settlement</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>
        </Tabs>
      </ConfigProvider>
    </DemoBox>
  );
}
