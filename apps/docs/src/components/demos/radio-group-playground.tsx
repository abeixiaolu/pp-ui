"use client";

import { useCallback, useMemo, useState } from "react";
import {
  RadioGroup,
  type RadioGroupOrientation,
  type RadioGroupSize,
  type RadioGroupVariant,
  type RadioOption,
} from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const VARIANTS: RadioGroupVariant[] = ["default", "button", "card"];
const SIZES: RadioGroupSize[] = ["sm", "md", "lg"];
const ORIENTATIONS: RadioGroupOrientation[] = ["vertical", "horizontal"];

const PLAN_OPTIONS: RadioOption[] = [
  { value: "basic", label: "基础版", description: "适合小型商户，包含基础对账与结算。" },
  { value: "pro", label: "专业版", description: "支持多门店、分账与经营分析。" },
  { value: "enterprise", label: "企业版", description: "专属通道、专属服务经理与定制报表。" },
];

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

export function RadioGroupPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<RadioGroupVariant>("default");
  const [size, setSize] = useState<RadioGroupSize>("md");
  const [orientation, setOrientation] = useState<RadioGroupOrientation>("vertical");
  const [disabled, setDisabled] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [value, setValue] = useState("pro");
  const [popupOpen, setPopupOpen] = useState(false);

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

  const handleShuffle = useCallback(() => {
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    setOrientation(pickRandom(ORIENTATIONS));
    setDisabled(pickRandomBool());
    setInvalid(pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "radio",
        rows: [
          buildSelectRow({
            id: "variant",
            label: "Variant",
            value: variant,
            options: VARIANTS,
            onChange: setVariant,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "size",
            label: "Size",
            value: size,
            options: SIZES,
            onChange: setSize,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "orientation",
            label: "Orientation",
            value: orientation,
            options: ORIENTATIONS,
            onChange: setOrientation,
            onOpenChange: setPopupOpen,
          }),
          buildToggleRow({
            id: "disabled",
            label: "Disabled",
            checked: disabled,
            onChange: setDisabled,
          }),
          buildToggleRow({
            id: "invalid",
            label: "Invalid",
            checked: invalid,
            onChange: setInvalid,
          }),
        ],
      },
    ],
    [disabled, invalid, orientation, size, variant]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, size, orientation, disabled, invalid]}
      popupOpen={popupOpen}
    >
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
    </DocsPlayground>
  );
}
