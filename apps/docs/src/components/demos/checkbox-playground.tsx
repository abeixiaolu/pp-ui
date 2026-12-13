"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { Checkbox, Field, FieldLabel } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

type CheckboxSize = "sm" | "md" | "lg";

const SIZES: CheckboxSize[] = ["sm", "md", "lg"];

function buildCode({
  size,
  checked,
  indeterminate,
  disabled,
  readOnly,
  invalid,
}: {
  size: CheckboxSize;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
}) {
  const attrs = [
    '    id="terms"',
    `    size="${size}"`,
    "    checked={checked}",
    "    onCheckedChange={setChecked}",
  ];
  if (indeterminate) attrs.push("    indeterminate");
  if (disabled) attrs.push("    disabled");
  if (readOnly) attrs.push("    readOnly");
  if (invalid) attrs.push('    aria-invalid="true"');

  return `const [checked, setChecked] = useState(${checked});

<Field orientation="horizontal">
  <Checkbox
${attrs.join("\n")}
  />
  <FieldLabel htmlFor="terms">同意服务条款</FieldLabel>
</Field>`;
}

export function CheckboxPlayground({ locale }: { locale?: "zh" | "en" }) {
  const id = useId();
  const [size, setSize] = useState<CheckboxSize>("md");
  const [checked, setChecked] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(
    () => buildCode({ size, checked, indeterminate, disabled, readOnly, invalid }),
    [size, checked, indeterminate, disabled, readOnly, invalid]
  );

  const handleShuffle = useCallback(() => {
    const nextDisabled = pickRandomBool();
    setSize(pickRandom(SIZES));
    setChecked(pickRandomBool(0.5));
    setIndeterminate(pickRandomBool());
    setDisabled(nextDisabled);
    // 禁用时只读无意义
    setReadOnly(!nextDisabled && pickRandomBool());
    setInvalid(pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "checkbox",
        rows: [
          buildSelectRow({
            id: "size",
            label: "Size",
            value: size,
            options: SIZES,
            onChange: setSize,
            onOpenChange: setPopupOpen,
          }),
          buildToggleRow({ id: "checked", label: "Checked", checked, onChange: setChecked }),
          buildToggleRow({
            id: "indeterminate",
            label: "Indeterminate",
            checked: indeterminate,
            onChange: setIndeterminate,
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
    [checked, disabled, indeterminate, invalid, readOnly, size]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[size, checked, indeterminate, disabled, readOnly, invalid]}
      popupOpen={popupOpen}
    >
      <Field orientation="horizontal" className="w-fit">
        <Checkbox
          id={id}
          size={size}
          checked={checked}
          onCheckedChange={setChecked}
          indeterminate={indeterminate}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid ? "true" : undefined}
        />
        <FieldLabel htmlFor={id}>同意服务条款</FieldLabel>
      </Field>
    </DocsPlayground>
  );
}
