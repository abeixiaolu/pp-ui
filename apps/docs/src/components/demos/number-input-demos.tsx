"use client";

import { useState } from "react";
import { NumberInput } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { useState } from "react";
import { NumberInput } from "@palmpay/ui";

export function NumberInputBasicDemo() {
  const [amount, setAmount] = useState<number | null>(128500.5);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <NumberInput
        aria-label="Transfer amount"
        prefix="¥"
        suffix="CNY"
        precision={2}
        thousandSeparator
        value={amount}
        onValueChange={setAmount}
      />
      <NumberInput
        aria-label="Fee rate"
        suffix="%"
        precision={2}
        step={0.05}
        min={0}
        max={100}
        defaultValue={0.6}
      />
    </div>
  );
}`;

export function NumberInputBasicDemo() {
  const [amount, setAmount] = useState<number | null>(128500.5);

  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-sm flex-col gap-3">
        <NumberInput
          aria-label="Transfer amount"
          prefix="¥"
          suffix="CNY"
          precision={2}
          thousandSeparator
          value={amount}
          onValueChange={setAmount}
        />
        <NumberInput
          aria-label="Fee rate"
          suffix="%"
          precision={2}
          step={0.05}
          min={0}
          max={100}
          defaultValue={0.6}
        />
      </div>
    </DemoBox>
  );
}
