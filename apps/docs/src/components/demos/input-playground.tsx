"use client";

import { useCallback, useMemo, useState } from "react";
import { Input, type InputSize, type InputVariant } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const VARIANTS: InputVariant[] = ["outlined", "filled", "borderless", "underlined"];
const SIZES: InputSize[] = ["sm", "md", "lg"];

function buildCode({
  variant,
  size,
  allowClear,
  disabled,
  readOnly,
  invalid,
}: {
  variant: InputVariant;
  size: InputSize;
  allowClear: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
}) {
  const attrs = [
    `  variant="${variant}"`,
    `  size="${size}"`,
    '  placeholder="请输入关键字"',
    "  value={value}",
    "  onChange={(event) => setValue(event.target.value)}",
  ];
  if (allowClear) attrs.push("  allowClear");
  if (disabled) attrs.push("  disabled");
  if (readOnly) attrs.push("  readOnly");
  if (invalid) attrs.push('  aria-invalid="true"');

  return `const [value, setValue] = useState("Palm UI");

<Input
${attrs.join("\n")}
/>`;
}

export function InputPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<InputVariant>("outlined");
  const [size, setSize] = useState<InputSize>("md");
  const [allowClear, setAllowClear] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [value, setValue] = useState("Palm UI");
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(
    () => buildCode({ variant, size, allowClear, disabled, readOnly, invalid }),
    [variant, size, allowClear, disabled, readOnly, invalid]
  );

  const handleShuffle = useCallback(() => {
    const nextDisabled = pickRandomBool();
    const nextReadOnly = !nextDisabled && pickRandomBool();
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    setDisabled(nextDisabled);
    setReadOnly(nextReadOnly);
    // 禁用 / 只读时不渲染清除按钮，错误态在禁用时无意义
    setAllowClear(!nextDisabled && !nextReadOnly && pickRandomBool(0.5));
    setInvalid(!nextDisabled && pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "input",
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
          buildToggleRow({
            id: "allowClear",
            label: "AllowClear",
            checked: allowClear,
            onChange: setAllowClear,
          }),
          buildToggleRow({
            id: "invalid",
            label: "Invalid",
            checked: invalid,
            onChange: setInvalid,
          }),
          buildToggleRow({
            id: "readOnly",
            label: "ReadOnly",
            checked: readOnly,
            onChange: setReadOnly,
          }),
          buildToggleRow({
            id: "disabled",
            label: "Disabled",
            checked: disabled,
            onChange: setDisabled,
          }),
        ],
      },
    ],
    [allowClear, disabled, invalid, readOnly, size, variant]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, size, allowClear, disabled, readOnly, invalid]}
      popupOpen={popupOpen}
    >
      <Input
        variant={variant}
        size={size}
        placeholder="请输入关键字"
        allowClear={allowClear}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid ? "true" : undefined}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Keyword"
        className="w-72"
      />
    </DocsPlayground>
  );
}
