"use client";

import type { ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { Radio, RadioCard, RadioGroup } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const STATES_CODE = `import { Radio, RadioGroup } from "@palmpay/ui";

export function RadioStatesDemo() {
  return (
    <RadioGroup aria-label="Notification method" defaultValue="app">
      <Radio value="app">App</Radio>
      <Radio value="sms">SMS</Radio>
      <Radio value="phone">Phone</Radio>
      <Radio value="email" disabled>
        Email
      </Radio>
    </RadioGroup>
  );
}`;

const GROUPS_CODE = `import { Radio, RadioGroup } from "@palmpay/ui";

export function RadioGroupsDemo() {
  return (
    <>
      <RadioGroup aria-label="Weekday" defaultValue="mon">
        <Radio value="mon">Mon</Radio>
        <Radio value="tue">Tue</Radio>
        <Radio value="wed">Wed</Radio>
        <Radio value="thu">Thu</Radio>
      </RadioGroup>
      <RadioGroup aria-label="Time of day" gap="40" defaultValue="morning">
        <Radio value="morning">Morning</Radio>
        <Radio value="afternoon">Afternoon</Radio>
        <Radio value="evening">Evening</Radio>
      </RadioGroup>
      <RadioGroup aria-label="Delivery" orientation="vertical" defaultValue="standard">
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
        <Radio value="pickup">Pickup</Radio>
      </RadioGroup>
    </>
  );
}`;

const CARDS_CODE = `import { RadioCard, RadioGroup } from "@palmpay/ui";

export function RadioCardsDemo() {
  return (
    <RadioGroup aria-label="Recent beneficiaries" orientation="vertical" defaultValue="palm" className="w-full max-w-[400px] gap-2">
      <RadioCard
        value="palm"
        title="PalmPay"
        meta="(0041****456)"
        description="Jennifer Martinez"
        icon={<span className="size-10 rounded-full bg-primary" />}
      />
      <RadioCard
        value="bank"
        tone="tint"
        title="ONELOOP (PTE.) LIMITED"
        description={
          <>
            004145****456 <span className="font-normal">(America Bank)</span>
          </>
        }
        icon={<span className="size-10 rounded-full bg-[#2d7ffb]" />}
      />
      <RadioCard
        value="locked"
        disabled
        title="PalmPay"
        meta="(0041****456)"
        description="Jennifer Martinez"
        icon={<span className="size-10 rounded-full bg-primary" />}
      />
    </RadioGroup>
  );
}`;

function useDemoLocale() {
  const { pathname } = useLocation();
  return pathname.includes("/en/") ? "en" : "zh";
}

function Stack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col items-center gap-8">{children}</div>;
}

export function RadioStatesDemo() {
  const locale = useDemoLocale();

  return (
    <DemoBox
      code={STATES_CODE}
      locale={locale}
      align="center"
      padding="compact"
      minHeightClass="min-h-0"
    >
      <RadioGroup aria-label="Notification method" defaultValue="app">
        <Radio value="app">App</Radio>
        <Radio value="sms">SMS</Radio>
        <Radio value="phone">Phone</Radio>
        <Radio value="email" disabled>
          Email
        </Radio>
      </RadioGroup>
    </DemoBox>
  );
}

export function RadioGroupsDemo() {
  const locale = useDemoLocale();

  return (
    <DemoBox
      code={GROUPS_CODE}
      locale={locale}
      align="center"
      padding="compact"
      minHeightClass="min-h-0"
    >
      <Stack>
        <RadioGroup aria-label="Weekday" defaultValue="mon">
          <Radio value="mon">Mon</Radio>
          <Radio value="tue">Tue</Radio>
          <Radio value="wed">Wed</Radio>
          <Radio value="thu">Thu</Radio>
        </RadioGroup>
        <RadioGroup aria-label="Time of day" gap="40" defaultValue="morning">
          <Radio value="morning">Morning</Radio>
          <Radio value="afternoon">Afternoon</Radio>
          <Radio value="evening">Evening</Radio>
        </RadioGroup>
        <RadioGroup aria-label="Delivery" orientation="vertical" defaultValue="standard">
          <Radio value="standard">Standard</Radio>
          <Radio value="express">Express</Radio>
          <Radio value="pickup">Pickup</Radio>
        </RadioGroup>
      </Stack>
    </DemoBox>
  );
}

export function RadioCardsDemo() {
  const locale = useDemoLocale();

  return (
    <DemoBox
      code={CARDS_CODE}
      locale={locale}
      align="center"
      padding="compact"
      minHeightClass="min-h-0"
    >
      <RadioGroup
        aria-label="Recent beneficiaries"
        orientation="vertical"
        defaultValue="palm"
        className="w-full max-w-[400px] items-stretch gap-2"
      >
        <RadioCard
          value="palm"
          title="PalmPay"
          meta="(0041****456)"
          description="Jennifer Martinez"
          icon={<span className="size-10 rounded-full bg-primary" />}
        />
        <RadioCard
          value="bank"
          tone="tint"
          title="ONELOOP (PTE.) LIMITED"
          description={
            <>
              004145****456 <span className="font-normal">(America Bank)</span>
            </>
          }
          icon={<span className="size-10 rounded-full bg-[#2d7ffb]" />}
        />
        <RadioCard
          value="locked"
          disabled
          title="PalmPay"
          meta="(0041****456)"
          description="Jennifer Martinez"
          icon={<span className="size-10 rounded-full bg-primary" />}
        />
      </RadioGroup>
    </DemoBox>
  );
}
