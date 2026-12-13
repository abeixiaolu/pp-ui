"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  RadioGroup,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  type RadioGroupOrientation,
  type RadioGroupSize,
  type RadioGroupVariant,
  type RadioOption,
} from "@palmpay/ui";
import { DemoBox } from "@/components/demo-box";
import { useRightRailNode } from "@/lib/right-rail";

const VARIANTS: RadioGroupVariant[] = ["default", "button", "card"];
const SIZES: RadioGroupSize[] = ["sm", "md", "lg"];
const ORIENTATIONS: RadioGroupOrientation[] = ["vertical", "horizontal"];

const PLAN_OPTIONS: RadioOption[] = [
  { value: "basic", label: "基础版", description: "适合小型商户，包含基础对账与结算。" },
  { value: "pro", label: "专业版", description: "支持多门店、分账与经营分析。" },
  { value: "enterprise", label: "企业版", description: "专属通道、专属服务经理与定制报表。" },
];

function useIsWide() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const query = window.matchMedia("(min-width: 1280px)");
      query.addEventListener("change", onStoreChange);
      return () => query.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(min-width: 1280px)").matches,
    () => false
  );
}

const emptySubscribe = () => () => {};

function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function buildOptionsCode(variant: RadioGroupVariant) {
  const lines = PLAN_OPTIONS.map((option) => {
    if (variant === "card") {
      return `    { value: "${option.value}", label: "${option.label}", description: "${option.description}" },`;
    }
    return `    { value: "${option.value}", label: "${option.label}" },`;
  });
  return `options={[\n${lines.join("\n")}\n  ]}`;
}

function buildCode({
  variant,
  size,
  orientation,
  disabled,
  invalid,
}: {
  variant: RadioGroupVariant;
  size: RadioGroupSize;
  orientation: RadioGroupOrientation;
  disabled: boolean;
  invalid: boolean;
}) {
  const attrs = [
    `  variant="${variant}"`,
    `  size="${size}"`,
    `  orientation="${orientation}"`,
    "  value={value}",
    "  onValueChange={setValue}",
    '  name="plan"',
    "  required",
  ];
  if (disabled) attrs.push("  disabled");
  if (invalid) attrs.push('  aria-invalid="true"');

  return `const [value, setValue] = useState("pro");

<RadioGroup
${attrs.join("\n")}
  ${buildOptionsCode(variant)}
/>`;
}

function ControlRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-2 py-1">
      <span className="text-sm text-tertiary">{label}</span>
      {children}
    </div>
  );
}

function PlaygroundControls({
  variant,
  size,
  orientation,
  disabled,
  invalid,
  onVariant,
  onSize,
  onOrientation,
  onDisabled,
  onInvalid,
}: {
  variant: RadioGroupVariant;
  size: RadioGroupSize;
  orientation: RadioGroupOrientation;
  disabled: boolean;
  invalid: boolean;
  onVariant: (value: RadioGroupVariant) => void;
  onSize: (value: RadioGroupSize) => void;
  onOrientation: (value: RadioGroupOrientation) => void;
  onDisabled: (value: boolean) => void;
  onInvalid: (value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-subtle p-2">
      <ControlRow label="Variant">
        <Select value={variant} onValueChange={(next) => onVariant(next as RadioGroupVariant)}>
          <SelectTrigger size="sm" className="w-28" aria-label="Variant">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {VARIANTS.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ControlRow>

      <ControlRow label="Size">
        <Select value={size} onValueChange={(next) => onSize(next as RadioGroupSize)}>
          <SelectTrigger size="sm" className="w-28" aria-label="Size">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SIZES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ControlRow>

      <ControlRow label="Orientation">
        <Select
          value={orientation}
          onValueChange={(next) => onOrientation(next as RadioGroupOrientation)}
        >
          <SelectTrigger size="sm" className="w-28" aria-label="Orientation">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ORIENTATIONS.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ControlRow>

      <ControlRow label="Disabled">
        <Switch checked={disabled} onCheckedChange={onDisabled} aria-label="Disabled" />
      </ControlRow>

      <ControlRow label="Invalid">
        <Switch checked={invalid} onCheckedChange={onInvalid} aria-label="Invalid" />
      </ControlRow>
    </div>
  );
}

export function RadioGroupPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<RadioGroupVariant>("default");
  const [size, setSize] = useState<RadioGroupSize>("md");
  const [orientation, setOrientation] = useState<RadioGroupOrientation>("vertical");
  const [disabled, setDisabled] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [value, setValue] = useState("pro");

  const railNode = useRightRailNode();
  const isWide = useIsWide();
  const mounted = useMounted();

  const code = useMemo(
    () => buildCode({ variant, size, orientation, disabled, invalid }),
    [variant, size, orientation, disabled, invalid]
  );

  const options = useMemo(
    () =>
      variant === "card"
        ? PLAN_OPTIONS
        : PLAN_OPTIONS.map(({ value: optionValue, label }) => ({ value: optionValue, label })),
    [variant]
  );

  const controls = (
    <PlaygroundControls
      variant={variant}
      size={size}
      orientation={orientation}
      disabled={disabled}
      invalid={invalid}
      onVariant={setVariant}
      onSize={setSize}
      onOrientation={setOrientation}
      onDisabled={setDisabled}
      onInvalid={setInvalid}
    />
  );

  return (
    <div>
      <DemoBox code={code} locale={locale} minHeightClass="min-h-[280px]">
        <RadioGroup
          variant={variant}
          size={size}
          orientation={orientation}
          disabled={disabled}
          aria-invalid={invalid ? "true" : undefined}
          value={value}
          onValueChange={(next) => setValue(next as string)}
          name="plan"
          required
          options={options}
          aria-label="Plan"
          className={variant === "card" ? "w-72" : "w-fit"}
        />
      </DemoBox>

      {mounted &&
        isWide &&
        railNode &&
        createPortal(<div className="p-1">{controls}</div>, railNode)}
      {mounted && !isWide && <div className="mt-4">{controls}</div>}
    </div>
  );
}
