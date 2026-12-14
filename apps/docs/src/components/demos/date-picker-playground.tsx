"use client";

import { useCallback, useMemo, useState } from "react";
import { DatePicker, type DatePreset, type DatePickerProps } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const DEC_2026 = new Date(2026, 11, 1);
const DEFAULT_DATE = new Date(2026, 11, 15);

const SIZES: NonNullable<DatePickerProps["size"]>[] = ["sm", "md", "lg"];

const PRESETS: DatePreset<Date>[] = [
  { label: "今天", value: () => new Date(2026, 11, 13) },
  { label: "下周五", value: () => new Date(2026, 11, 18) },
];

type PlaygroundState = {
  size: NonNullable<DatePickerProps["size"]>;
  allowClear: boolean;
  allowInput: boolean;
  showToday: boolean;
  presets: boolean;
  required: boolean;
  invalid: boolean;
  readOnly: boolean;
  disabled: boolean;
};

/** 禁用 / 只读时清除按钮与手动输入无意义，统一归一化，保证预览、代码、开关一致。 */
function normalize(state: PlaygroundState): PlaygroundState {
  const disabled = state.disabled;
  const readOnly = disabled ? false : state.readOnly;
  return {
    ...state,
    readOnly,
    allowClear: state.allowClear && !disabled && !readOnly,
    allowInput: state.allowInput && !disabled && !readOnly,
    invalid: state.invalid && !disabled,
  };
}

function buildCode(state: PlaygroundState) {
  const attrs = [
    `  size="${state.size}"`,
    "  value={value}",
    "  onChange={setValue}",
    '  placeholder="请选择日期"',
  ];
  if (state.allowClear) attrs.push("  allowClear");
  if (state.allowInput) attrs.push("  allowInput");
  if (state.showToday) attrs.push("  showToday");
  if (state.presets) attrs.push("  presets={presets}");
  if (state.required) attrs.push("  required");
  if (state.invalid) attrs.push("  invalid");
  if (state.readOnly) attrs.push("  readOnly");
  if (state.disabled) attrs.push("  disabled");
  attrs.push('  className="w-72"');

  return `const [value, setValue] = useState<Date | null>(new Date(2026, 11, 15));

<DatePicker
${attrs.join("\n")}
/>`;
}

export function DatePickerPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [size, setSize] = useState<NonNullable<DatePickerProps["size"]>>("md");
  const [allowClear, setAllowClear] = useState(true);
  const [allowInput, setAllowInput] = useState(true);
  const [showToday, setShowToday] = useState(true);
  const [presets, setPresets] = useState(false);
  const [required, setRequired] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [value, setValue] = useState<Date | null>(DEFAULT_DATE);
  const [popupOpen, setPopupOpen] = useState(false);

  const state = normalize({
    size,
    allowClear,
    allowInput,
    showToday,
    presets,
    required,
    invalid,
    readOnly,
    disabled,
  });
  const code = buildCode(state);

  const handleShuffle = useCallback(() => {
    const nextDisabled = pickRandomBool();
    const nextReadOnly = !nextDisabled && pickRandomBool();
    setSize(pickRandom(SIZES));
    setDisabled(nextDisabled);
    setReadOnly(nextReadOnly);
    setAllowClear(!nextDisabled && !nextReadOnly && pickRandomBool(0.5));
    setAllowInput(!nextDisabled && !nextReadOnly && pickRandomBool(0.7));
    setShowToday(pickRandomBool(0.5));
    setPresets(pickRandomBool(0.4));
    setRequired(pickRandomBool());
    setInvalid(!nextDisabled && pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "date-picker",
        rows: [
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
            checked: state.allowClear,
            onChange: setAllowClear,
            disabled: disabled || readOnly,
          }),
          buildToggleRow({
            id: "allowInput",
            label: "AllowInput",
            checked: state.allowInput,
            onChange: setAllowInput,
            disabled: disabled || readOnly,
          }),
          buildToggleRow({
            id: "showToday",
            label: "ShowToday",
            checked: showToday,
            onChange: setShowToday,
          }),
          buildToggleRow({
            id: "presets",
            label: "Presets",
            checked: presets,
            onChange: setPresets,
          }),
          buildToggleRow({
            id: "required",
            label: "Required",
            checked: required,
            onChange: setRequired,
          }),
          buildToggleRow({
            id: "invalid",
            label: "Invalid",
            checked: state.invalid,
            onChange: setInvalid,
            disabled,
          }),
          buildToggleRow({
            id: "readOnly",
            label: "ReadOnly",
            checked: state.readOnly,
            onChange: setReadOnly,
            disabled,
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
    [
      size,
      state.allowClear,
      state.allowInput,
      state.invalid,
      state.readOnly,
      showToday,
      presets,
      required,
      disabled,
      readOnly,
    ]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[
        size,
        allowClear,
        allowInput,
        showToday,
        presets,
        required,
        invalid,
        readOnly,
        disabled,
      ]}
      popupOpen={popupOpen}
    >
      <DatePicker
        size={state.size}
        value={value}
        onChange={setValue}
        defaultMonth={DEC_2026}
        placeholder="请选择日期"
        allowClear={state.allowClear}
        allowInput={state.allowInput}
        showToday={showToday}
        presets={presets ? PRESETS : undefined}
        required={required}
        invalid={state.invalid}
        readOnly={state.readOnly}
        disabled={disabled}
        className="w-72"
      />
    </DocsPlayground>
  );
}
