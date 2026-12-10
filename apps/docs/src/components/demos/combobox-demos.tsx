"use client";

import { useState } from "react";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  type ComboboxItemData,
} from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const CURRENCIES = [
  { value: "ngn", label: "NGN - Nigerian Naira" },
  { value: "usd", label: "USD - US Dollar" },
  { value: "eur", label: "EUR - Euro" },
  { value: "gbp", label: "GBP - British Pound" },
  { value: "kes", label: "KES - Kenyan Shilling" },
  { value: "ghs", label: "GHS - Ghanaian Cedi" },
];

const BASIC_CODE = `import { useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@palmpay/ui";

const CURRENCIES = [
  { value: "ngn", label: "NGN - Nigerian Naira" },
  { value: "usd", label: "USD - US Dollar" },
  { value: "eur", label: "EUR - Euro" },
  { value: "gbp", label: "GBP - British Pound" },
  { value: "kes", label: "KES - Kenyan Shilling" },
  { value: "ghs", label: "GHS - Ghanaian Cedi" },
];

export function ComboboxBasicDemo() {
  const [value, setValue] = useState("ngn");

  return (
    <div className="w-72">
      <Combobox items={CURRENCIES} value={value} onValueChange={setValue}>
        <ComboboxInput clearable aria-label="Currency" />
        <ComboboxContent>
          <ComboboxEmpty />
          <ComboboxList>
            {(item) => {
              const obj = typeof item === "string" ? { value: item, label: item } : item;
              return (
                <ComboboxItem key={obj.value} value={obj.value}>
                  {obj.label}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}`;

export function ComboboxBasicDemo() {
  const [value, setValue] = useState("ngn");

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="w-72">
        <Combobox items={CURRENCIES} value={value} onValueChange={setValue}>
          <ComboboxInput clearable aria-label="Currency" />
          <ComboboxContent>
            <ComboboxEmpty />
            <ComboboxList>
              {(item) => {
                const obj = typeof item === "string" ? { value: item, label: item } : item;
                return (
                  <ComboboxItem key={obj.value} value={obj.value}>
                    {obj.label}
                  </ComboboxItem>
                );
              }}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    </DemoBox>
  );
}

const MULTI_CODE = `import { useState } from "react";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  type ComboboxItemData,
} from "@palmpay/ui";

export function ComboboxMultipleDemo() {
  const [items, setItems] = useState<ComboboxItemData[]>([
    "Payout",
    "Collection",
    "Refund",
    "Settlement",
  ]);
  const [selected, setSelected] = useState<string[]>(["Payout", "Settlement"]);

  return (
    <div className="w-80">
      <Combobox
        multiple
        items={items}
        value={selected}
        onValueChange={setSelected}
        onCreate={(query) => {
          setItems((prev) => [...prev, query]);
          return query;
        }}
      >
        <ComboboxChips clearable aria-label="Tags" />
        <ComboboxContent>
          <ComboboxEmpty />
          <ComboboxList>
            {(item) => {
              const val = typeof item === "string" ? item : item.value;
              return (
                <ComboboxItem key={val} value={val}>
                  {val}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}`;

export function ComboboxMultipleDemo() {
  const [items, setItems] = useState<ComboboxItemData[]>([
    "Payout",
    "Collection",
    "Refund",
    "Settlement",
  ]);
  const [selected, setSelected] = useState<string[]>(["Payout", "Settlement"]);

  return (
    <DemoBox code={MULTI_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="w-80">
        <Combobox
          multiple
          items={items}
          value={selected}
          onValueChange={setSelected}
          onCreate={(query) => {
            setItems((prev) => [...prev, query]);
            return query;
          }}
        >
          <ComboboxChips clearable aria-label="Tags" />
          <ComboboxContent>
            <ComboboxEmpty />
            <ComboboxList>
              {(item) => {
                const val = typeof item === "string" ? item : item.value;
                return (
                  <ComboboxItem key={val} value={val}>
                    {val}
                  </ComboboxItem>
                );
              }}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    </DemoBox>
  );
}
