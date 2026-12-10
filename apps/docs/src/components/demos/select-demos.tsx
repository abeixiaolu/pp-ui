"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@palmpay/ui";

export function SelectBasicDemo() {
  const [currency, setCurrency] = useState("ngn");

  return (
    <div className="w-64">
      <Select value={currency} onValueChange={setCurrency}>
        <SelectTrigger aria-label="Settlement currency" />
        <SelectContent>
          <SelectItem value="ngn">NGN - Nigerian Naira</SelectItem>
          <SelectItem value="usd">USD - US Dollar</SelectItem>
          <SelectItem value="eur">EUR - Euro</SelectItem>
          <SelectItem value="ghs" disabled>
            GHS - Ghanaian Cedi
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}`;

export function SelectBasicDemo() {
  const [currency, setCurrency] = useState("ngn");

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="w-64">
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger aria-label="Settlement currency" />
          <SelectContent>
            <SelectItem value="ngn">NGN - Nigerian Naira</SelectItem>
            <SelectItem value="usd">USD - US Dollar</SelectItem>
            <SelectItem value="eur">EUR - Euro</SelectItem>
            <SelectItem value="ghs" disabled>
              GHS - Ghanaian Cedi
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </DemoBox>
  );
}

const GROUPS_CODE = `import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from "@palmpay/ui";

export function SelectGroupsDemo() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="w-56">
        <Select defaultValue="lagos">
          <SelectTrigger variant="outline" aria-label="Region" />
          <SelectContent>
            <SelectGroup>
              <SelectLabel>West Africa</SelectLabel>
              <SelectItem value="lagos">Lagos (WAT)</SelectItem>
              <SelectItem value="accra">Accra (GMT)</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>East Africa</SelectLabel>
              <SelectItem value="nairobi">Nairobi (EAT)</SelectItem>
              <SelectItem value="kampala">Kampala (EAT)</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="w-48">
        <Select size="sm" defaultValue="filled">
          <SelectTrigger variant="filled" aria-label="Filled select" />
          <SelectContent>
            <SelectItem value="filled">Filled (sm)</SelectItem>
            <SelectItem value="compact">Compact option</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}`;

export function SelectGroupsDemo() {
  return (
    <DemoBox code={GROUPS_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-wrap items-start gap-4">
        <div className="w-56">
          <Select defaultValue="lagos">
            <SelectTrigger variant="outline" aria-label="Region" />
            <SelectContent>
              <SelectGroup>
                <SelectLabel>West Africa</SelectLabel>
                <SelectItem value="lagos">Lagos (WAT)</SelectItem>
                <SelectItem value="accra">Accra (GMT)</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>East Africa</SelectLabel>
                <SelectItem value="nairobi">Nairobi (EAT)</SelectItem>
                <SelectItem value="kampala">Kampala (EAT)</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="w-48">
          <Select size="sm" defaultValue="filled">
            <SelectTrigger variant="filled" aria-label="Filled select" />
            <SelectContent>
              <SelectItem value="filled">Filled (sm)</SelectItem>
              <SelectItem value="compact">Compact option</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </DemoBox>
  );
}
