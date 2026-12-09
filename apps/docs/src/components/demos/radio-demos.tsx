"use client";

import type { ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { Radio, RadioCard, RadioGroup } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const STATES_CODE = {
  zh: `import { Radio, RadioGroup } from "@palmpay/ui";

export function RadioStatesDemo() {
  return (
    <RadioGroup aria-label="通知方式" defaultValue="app">
      <Radio value="app">App 通知</Radio>
      <Radio value="sms">短信通知</Radio>
      <Radio value="phone">电话通知</Radio>
      <Radio value="email" disabled>
        邮件通知
      </Radio>
    </RadioGroup>
  );
}`,
  en: `import { Radio, RadioGroup } from "@palmpay/ui";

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
}`,
};

const GROUPS_CODE = {
  zh: `import { Radio, RadioGroup } from "@palmpay/ui";

export function RadioGroupsDemo() {
  return (
    <>
      <RadioGroup aria-label="工作日" defaultValue="mon">
        <Radio value="mon">周一</Radio>
        <Radio value="tue">周二</Radio>
        <Radio value="wed">周三</Radio>
        <Radio value="thu">周四</Radio>
      </RadioGroup>
      <RadioGroup aria-label="时段" gap="40" defaultValue="morning">
        <Radio value="morning">上午</Radio>
        <Radio value="afternoon">下午</Radio>
        <Radio value="evening">晚上</Radio>
      </RadioGroup>
      <RadioGroup aria-label="配送方式" orientation="vertical" defaultValue="standard">
        <Radio value="standard">标准配送</Radio>
        <Radio value="express">加急配送</Radio>
        <Radio value="pickup">到店自提</Radio>
      </RadioGroup>
    </>
  );
}`,
  en: `import { Radio, RadioGroup } from "@palmpay/ui";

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
}`,
};

const CARDS_CODE = {
  zh: `import { RadioCard, RadioGroup } from "@palmpay/ui";

export function RadioCardsDemo() {
  return (
    <RadioGroup aria-label="最近收款人" orientation="vertical" defaultValue="palm" className="w-full max-w-[400px] gap-2">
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
}`,
  en: `import { RadioCard, RadioGroup } from "@palmpay/ui";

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
}`,
};

function useDemoLocale() {
  const { pathname } = useLocation();
  return pathname.includes("/en/") ? "en" : "zh";
}

function Stack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col items-center gap-8">{children}</div>;
}

export function RadioStatesDemo() {
  const locale = useDemoLocale();
  const zh = locale === "zh";

  return (
    <DemoBox
      code={STATES_CODE[locale]}
      locale={locale}
      align="center"
      padding="compact"
      minHeightClass="min-h-0"
    >
      <RadioGroup aria-label={zh ? "通知方式" : "Notification method"} defaultValue="app">
        <Radio value="app">{zh ? "App 通知" : "App"}</Radio>
        <Radio value="sms">{zh ? "短信通知" : "SMS"}</Radio>
        <Radio value="phone">{zh ? "电话通知" : "Phone"}</Radio>
        <Radio value="email" disabled>
          {zh ? "邮件通知" : "Email"}
        </Radio>
      </RadioGroup>
    </DemoBox>
  );
}

export function RadioGroupsDemo() {
  const locale = useDemoLocale();
  const zh = locale === "zh";

  return (
    <DemoBox
      code={GROUPS_CODE[locale]}
      locale={locale}
      align="center"
      padding="compact"
      minHeightClass="min-h-0"
    >
      <Stack>
        <RadioGroup aria-label={zh ? "工作日" : "Weekday"} defaultValue="mon">
          <Radio value="mon">{zh ? "周一" : "Mon"}</Radio>
          <Radio value="tue">{zh ? "周二" : "Tue"}</Radio>
          <Radio value="wed">{zh ? "周三" : "Wed"}</Radio>
          <Radio value="thu">{zh ? "周四" : "Thu"}</Radio>
        </RadioGroup>
        <RadioGroup aria-label={zh ? "时段" : "Time of day"} gap="40" defaultValue="morning">
          <Radio value="morning">{zh ? "上午" : "Morning"}</Radio>
          <Radio value="afternoon">{zh ? "下午" : "Afternoon"}</Radio>
          <Radio value="evening">{zh ? "晚上" : "Evening"}</Radio>
        </RadioGroup>
        <RadioGroup
          aria-label={zh ? "配送方式" : "Delivery"}
          orientation="vertical"
          defaultValue="standard"
        >
          <Radio value="standard">{zh ? "标准配送" : "Standard"}</Radio>
          <Radio value="express">{zh ? "加急配送" : "Express"}</Radio>
          <Radio value="pickup">{zh ? "到店自提" : "Pickup"}</Radio>
        </RadioGroup>
      </Stack>
    </DemoBox>
  );
}

export function RadioCardsDemo() {
  const locale = useDemoLocale();

  return (
    <DemoBox
      code={CARDS_CODE[locale]}
      locale={locale}
      align="center"
      padding="compact"
      minHeightClass="min-h-0"
    >
      <RadioGroup
        aria-label={locale === "zh" ? "最近收款人" : "Recent beneficiaries"}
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
