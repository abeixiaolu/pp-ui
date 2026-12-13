"use client";

import { useCallback, useMemo, useState } from "react";
import { Textarea, type InputSize, type TextareaVariant } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const VARIANTS: TextareaVariant[] = ["outlined", "filled", "borderless", "underlined"];
const SIZES: InputSize[] = ["sm", "md", "lg"];
/** 开启 showCount 时配套的字数上限，让计数显示「当前 / 上限」 */
const MAX_LENGTH = 100;

function buildCode({
  variant,
  size,
  showCount,
  disabled,
  readOnly,
  invalid,
}: {
  variant: TextareaVariant;
  size: InputSize;
  showCount: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
}) {
  const attrs = [
    `  variant="${variant}"`,
    `  size="${size}"`,
    '  placeholder="请输入备注"',
    "  value={value}",
    "  onChange={(event) => setValue(event.target.value)}",
  ];
  if (showCount) attrs.push("  showCount", `  maxLength={${MAX_LENGTH}}`);
  if (disabled) attrs.push("  disabled");
  if (readOnly) attrs.push("  readOnly");
  if (invalid) attrs.push('  aria-invalid="true"');

  return `const [value, setValue] = useState("Palm UI");

<Textarea
${attrs.join("\n")}
/>`;
}

export function TextareaPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<TextareaVariant>("outlined");
  const [size, setSize] = useState<InputSize>("md");
  const [showCount, setShowCount] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [value, setValue] = useState("Palm UI");
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(
    () => buildCode({ variant, size, showCount, disabled, readOnly, invalid }),
    [variant, size, showCount, disabled, readOnly, invalid]
  );

  const handleShuffle = useCallback(() => {
    const nextDisabled = pickRandomBool();
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    setShowCount(pickRandomBool(0.5));
    setDisabled(nextDisabled);
    // 禁用时只读、错误态都无意义
    setReadOnly(!nextDisabled && pickRandomBool());
    setInvalid(!nextDisabled && pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "textarea",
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
            id: "showCount",
            label: "ShowCount",
            checked: showCount,
            onChange: setShowCount,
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
    [disabled, invalid, readOnly, showCount, size, variant]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, size, showCount, disabled, readOnly, invalid]}
      popupOpen={popupOpen}
    >
      <Textarea
        variant={variant}
        size={size}
        placeholder="请输入备注"
        showCount={showCount}
        maxLength={showCount ? MAX_LENGTH : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid ? "true" : undefined}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Remark"
        className="w-72"
      />
    </DocsPlayground>
  );
}
