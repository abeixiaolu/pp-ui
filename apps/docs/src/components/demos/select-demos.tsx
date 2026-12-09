"use client";

import { useState, type ReactNode } from "react";
import { ConfigProvider, Select, type SelectOption, type SelectOptionItem } from "@palmpay/ui";
import { Globe } from "lucide-react";
import { DemoBox } from "../demo-box";

const CURRENCY_OPTIONS: SelectOption[] = [
  { value: "NGN", label: "NGN" },
  { value: "GHS", label: "GHS" },
  { value: "TZS", label: "TZS" },
  { value: "KES", label: "KES" },
  { value: "UGX", label: "UGX" },
  { value: "CNY", label: "CNY" },
  { value: "HKD", label: "HKD" },
  { value: "SGD", label: "SGD" },
  { value: "GBP", label: "GBP" },
];

const RICH_GROUPED_OPTIONS: SelectOptionItem[] = [
  {
    label: "Africa",
    options: [
      { value: "NGN", label: "NGN", description: "Nigerian Naira", meta: "₦" },
      { value: "GHS", label: "GHS", description: "Ghanaian Cedi", meta: "₵" },
      { value: "KES", label: "KES", description: "Kenyan Shilling", meta: "KSh" },
      {
        value: "TZS",
        label: "TZS",
        description: "Tanzanian Shilling",
        meta: "TSh",
        disabled: true,
      },
    ],
  },
  {
    label: "Asia & Global",
    options: [
      { value: "CNY", label: "CNY", description: "Chinese Yuan", meta: "¥" },
      { value: "HKD", label: "HKD", description: "Hong Kong Dollar", meta: "HK$" },
      { value: "SGD", label: "SGD", description: "Singapore Dollar", meta: "S$" },
      { value: "GBP", label: "GBP", description: "British Pound", meta: "£" },
    ],
  },
];

const BASIC_CODE = `import { Select } from "@palmpay/ui";

const options = [
  { value: "NGN", label: "NGN" },
  { value: "GHS", label: "GHS" },
  { value: "KES", label: "KES" },
  { value: "USD", label: "USD", disabled: true },
];

export function SelectBasicDemo() {
  return (
    <>
      <Select aria-label="Default" placeholder="Please select" options={options} />
      <Select aria-label="Filled" defaultValue="NGN" options={options} />
      <Select aria-label="Invalid" placeholder="Please select" invalid options={options} />
      <Select aria-label="Disabled" defaultValue="NGN" disabled options={options} />
    </>
  );
}`;

const MULTIPLE_CODE = `import { Select } from "@palmpay/ui";

export function SelectMultipleDemo() {
  return (
    <>
      <Select
        aria-label="Multi-line currencies"
        multiple
        showSelectAll
        options={CURRENCY_OPTIONS}
        defaultValue={["NGN", "GHS", "KES", "UGX", "CNY", "HKD"]}
      />
      <Select
        aria-label="Collapsed tags"
        multiple
        maxTagCount={3}
        options={CURRENCY_OPTIONS}
        defaultValue={["NGN", "GHS", "KES", "UGX", "CNY"]}
      />
      <Select
        aria-label="Disabled multi"
        multiple
        disabled
        options={CURRENCY_OPTIONS}
        defaultValue={["NGN", "GHS", "KES"]}
      />
    </>
  );
}`;

const SEARCH_CODE = `import { useState } from "react";
import { Select } from "@palmpay/ui";

export function SelectSearchDemo() {
  const [loading, setLoading] = useState(false);
  const [remoteOptions, setRemoteOptions] = useState(CURRENCY_OPTIONS);

  const handleSearch = (query: string) => {
    setLoading(true);
    setTimeout(() => {
      const q = query.trim().toLowerCase();
      setRemoteOptions(
        CURRENCY_OPTIONS.filter((item) => item.label.toLowerCase().includes(q))
      );
      setLoading(false);
    }, 300);
  };

  return (
    <>
      <Select aria-label="Local search" searchable options={RICH_GROUPED_OPTIONS} />
      <Select
        aria-label="Remote search"
        searchable
        loading={loading}
        filterOption={false}
        options={remoteOptions}
        onSearchChange={handleSearch}
      />
    </>
  );
}`;

const GROUPED_CODE = `import { Select } from "@palmpay/ui";
import { Globe } from "lucide-react";

export function SelectGroupedDemo() {
  return (
    <Select
      aria-label="Settlement currency"
      searchable
      leadingIcon={<Globe />}
      options={RICH_GROUPED_OPTIONS}
      defaultValue="NGN"
      dropdownFooter={<span>共 8 种结算币种</span>}
    />
  );
}`;

const VARIANTS_CODE = `import { Select } from "@palmpay/ui";

export function SelectVariantsDemo() {
  return (
    <>
      <Select
        aria-label="Outline"
        variant="outline"
        defaultValue="NGN"
        options={CURRENCY_OPTIONS}
      />
      <Select
        aria-label="Borderless"
        variant="borderless"
        defaultValue="NGN"
        options={CURRENCY_OPTIONS}
      />
    </>
  );
}`;

const SIZES_CODE = `import { ConfigProvider, Select } from "@palmpay/ui";

export function SelectSizesDemo() {
  return (
    <>
      <Select size="lg" aria-label="Large" placeholder="Large" options={CURRENCY_OPTIONS} />
      <Select size="md" aria-label="Medium" placeholder="Medium" options={CURRENCY_OPTIONS} />
      <Select size="sm" aria-label="Small" placeholder="Small" options={CURRENCY_OPTIONS} />
      <ConfigProvider density="compact">
        <Select aria-label="Compact" placeholder="Compact density" options={CURRENCY_OPTIONS} />
      </ConfigProvider>
    </>
  );
}`;

function Stack({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-[400px] flex-col gap-5">{children}</div>;
}

export function SelectBasicDemo() {
  const options: SelectOption[] = [
    { value: "NGN", label: "NGN" },
    { value: "GHS", label: "GHS" },
    { value: "KES", label: "KES" },
    { value: "UGX", label: "UGX", disabled: true },
  ];

  return (
    <DemoBox code={BASIC_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Select aria-label="Default" placeholder="Please select" options={options} />
        <Select aria-label="Filled" defaultValue="NGN" options={options} />
        <Select aria-label="Invalid" placeholder="Please select" invalid options={options} />
        <Select aria-label="Disabled" defaultValue="NGN" disabled options={options} />
      </Stack>
    </DemoBox>
  );
}

export function SelectMultipleDemo() {
  return (
    <DemoBox code={MULTIPLE_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Select
          aria-label="Multi-line currencies"
          multiple
          showSelectAll
          options={CURRENCY_OPTIONS}
          defaultValue={["NGN", "GHS", "KES", "UGX", "CNY", "HKD"]}
        />
        <Select
          aria-label="Collapsed tags"
          multiple
          maxTagCount={3}
          options={CURRENCY_OPTIONS}
          defaultValue={["NGN", "GHS", "KES", "UGX", "CNY"]}
        />
        <Select
          aria-label="Disabled multi"
          multiple
          disabled
          options={CURRENCY_OPTIONS}
          defaultValue={["NGN", "GHS", "KES"]}
        />
      </Stack>
    </DemoBox>
  );
}

export function SelectSearchDemo() {
  const [loading, setLoading] = useState(false);
  const [remoteOptions, setRemoteOptions] = useState<SelectOption[]>(CURRENCY_OPTIONS);

  const handleRemoteSearch = (query: string) => {
    setLoading(true);
    window.setTimeout(() => {
      const normalized = query.trim().toLowerCase();
      setRemoteOptions(
        CURRENCY_OPTIONS.filter((item) => item.label.toLowerCase().includes(normalized))
      );
      setLoading(false);
    }, 260);
  };

  return (
    <DemoBox code={SEARCH_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Select
          aria-label="Local search"
          searchable
          placeholder="Search currency..."
          options={RICH_GROUPED_OPTIONS}
        />
        <Select
          aria-label="Remote search"
          searchable
          loading={loading}
          filterOption={false}
          placeholder="Remote async search..."
          options={remoteOptions}
          onSearchChange={handleRemoteSearch}
        />
      </Stack>
    </DemoBox>
  );
}

export function SelectGroupedDemo() {
  return (
    <DemoBox code={GROUPED_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Select
          aria-label="Settlement currency"
          searchable
          leadingIcon={<Globe />}
          options={RICH_GROUPED_OPTIONS}
          defaultValue="NGN"
          dropdownFooter={<span className="text-assist">共 8 种结算币种（含 1 项禁用）</span>}
        />
      </Stack>
    </DemoBox>
  );
}

export function SelectVariantsDemo() {
  return (
    <DemoBox code={VARIANTS_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Select
          aria-label="Outline"
          variant="outline"
          defaultValue="NGN"
          options={CURRENCY_OPTIONS}
        />
        <Select
          aria-label="Borderless"
          variant="borderless"
          defaultValue="NGN"
          options={CURRENCY_OPTIONS}
        />
      </Stack>
    </DemoBox>
  );
}

export function SelectSizesDemo() {
  return (
    <DemoBox code={SIZES_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <Stack>
        <Select size="lg" aria-label="Large" placeholder="Large" options={CURRENCY_OPTIONS} />
        <Select size="md" aria-label="Medium" placeholder="Medium" options={CURRENCY_OPTIONS} />
        <Select size="sm" aria-label="Small" placeholder="Small" options={CURRENCY_OPTIONS} />
        <ConfigProvider density="compact">
          <Select aria-label="Compact" placeholder="Compact density" options={CURRENCY_OPTIONS} />
        </ConfigProvider>
      </Stack>
    </DemoBox>
  );
}
