"use client";

import { useState } from "react";
import { InformationIcon, SearchIcon } from "@palmpay/icons";
import { Button, Input, type InputSize, type InputVariant } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const OVERVIEW_CODE = `import { InformationIcon, SearchIcon } from "@palmpay/icons";
import { Input } from "@palmpay/ui";

export function InputOverviewDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">Search · clearable</span>
        <Input
          aria-label="Search"
          placeholder="Search…"
          leadingIcon={<SearchIcon />}
          defaultValue="PalmPay"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">Trailing icon · clear action off</span>
        <Input
          aria-label="Email"
          placeholder="name@palmpay.com"
          trailingIcon={<InformationIcon />}
          allowClear={false}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">Validation error</span>
        <Input aria-label="Error" invalid defaultValue="Invalid value" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-pp-sm text-assist">Read only</span>
        <Input aria-label="Read only" readOnly defaultValue="Read-only value" />
      </div>
    </div>
  );
}`;

const PLAYGROUND_CODE = `import { useState } from "react";
import { SearchIcon } from "@palmpay/icons";
import { Button, Input, type InputSize, type InputVariant } from "@palmpay/ui";

const VARIANTS = ["outline", "filled", "borderless"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export function InputPlaygroundDemo() {
  const [variant, setVariant] = useState<InputVariant>("outline");
  const [size, setSize] = useState<InputSize>("md");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">variant</span>
          <div className="flex flex-wrap gap-1">
            {VARIANTS.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={variant === item ? "primary" : "secondary"}
                onClick={() => setVariant(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">size</span>
          <div className="flex flex-wrap gap-1">
            {SIZES.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={size === item ? "primary" : "secondary"}
                onClick={() => setSize(item)}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <Input
        variant={variant}
        size={size}
        aria-label="Text"
        placeholder="Choose an appearance above"
        leadingIcon={<SearchIcon />}
      />
      <Input variant={variant} size={size} aria-label="Upload file" type="file" />
    </div>
  );
}`;

const VARIANTS = ["outline", "filled", "borderless"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export function InputOverviewDemo() {
  return (
    <DemoBox code={OVERVIEW_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">Search · clearable</span>
          <Input
            aria-label="Search"
            placeholder="Search…"
            leadingIcon={<SearchIcon />}
            defaultValue="PalmPay"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">Trailing icon · clear action off</span>
          <Input
            aria-label="Email"
            placeholder="name@palmpay.com"
            trailingIcon={<InformationIcon />}
            allowClear={false}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">Validation error</span>
          <Input aria-label="Error" invalid defaultValue="Invalid value" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-pp-sm text-assist">Read only</span>
          <Input aria-label="Read only" readOnly defaultValue="Read-only value" />
        </div>
      </div>
    </DemoBox>
  );
}

export function InputPlaygroundDemo() {
  const [variant, setVariant] = useState<InputVariant>("outline");
  const [size, setSize] = useState<InputSize>("md");

  return (
    <DemoBox code={PLAYGROUND_CODE} align="top" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-pp-sm text-assist">variant</span>
            <div className="flex flex-wrap gap-1">
              {VARIANTS.map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={variant === item ? "primary" : "secondary"}
                  onClick={() => setVariant(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-pp-sm text-assist">size</span>
            <div className="flex flex-wrap gap-1">
              {SIZES.map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={size === item ? "primary" : "secondary"}
                  onClick={() => setSize(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <Input
          variant={variant}
          size={size}
          aria-label="Text"
          placeholder="Choose an appearance above"
          leadingIcon={<SearchIcon />}
        />
        <Input variant={variant} size={size} aria-label="Upload file" type="file" />
      </div>
    </DemoBox>
  );
}
