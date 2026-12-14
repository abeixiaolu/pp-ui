"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DateRangePicker,
  type DatePreset,
  type DateRange,
  type DateRangePickerProps,
} from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const DEC_2026 = new Date(2026, 11, 1);
const DEFAULT_RANGE: DateRange = { from: new Date(2026, 11, 10), to: new Date(2026, 11, 20) };

const SIZES: NonNullable<DateRangePickerProps["size"]>[] = ["sm", "md", "lg"];
const MONTHS = ["1", "2"] as const;
const MAX_SPAN = ["none", "7", "30"] as const;

const PRESETS: DatePreset<DateRange>[] = [
  {
    label: "最近 7 天",
    value: () => ({ from: new Date(2026, 11, 7), to: new Date(2026, 11, 13) }),
  },
  { label: "本月", value: () => ({ from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) }) },
];

type Months = (typeof MONTHS)[number];
type MaxSpan = (typeof MAX_SPAN)[number];

type PlaygroundState = {
  size: NonNullable<DateRangePickerProps["size"]>;
  numberOfMonths: Months;
  maxSpan: MaxSpan;
  allowClear: boolean;
  allowInput: boolean;
  needConfirm: boolean;
  allowSameDay: boolean;
  presets: boolean;
  required: boolean;
  invalid: boolean;
  readOnly: boolean;
  disabled: boolean;
};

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
    `  numberOfMonths={${state.numberOfMonths}}`,
    "  value={range}",
    "  onChange={setRange}",
  ];
  if (state.maxSpan !== "none") attrs.push(`  maxSpanDays={${state.maxSpan}}`);
  if (state.needConfirm) attrs.push("  needConfirm");
  if (!state.allowSameDay) attrs.push("  allowSameDay={false}");
  if (state.allowClear) attrs.push("  allowClear");
  if (state.allowInput) attrs.push("  allowInput");
  if (state.presets) attrs.push("  presets={presets}");
  if (state.required) attrs.push("  required");
  if (state.invalid) attrs.push("  invalid");
  if (state.readOnly) attrs.push("  readOnly");
  if (state.disabled) attrs.push("  disabled");
  attrs.push('  className="w-full max-w-lg"');

  return `const [range, setRange] = useState<DateRange | null>({
  from: new Date(2026, 11, 10),
  to: new Date(2026, 11, 20),
});

<DateRangePicker
${attrs.join("\n")}
/>`;
}

export function DateRangePickerPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [size, setSize] = useState<NonNullable<DateRangePickerProps["size"]>>("md");
  const [numberOfMonths, setNumberOfMonths] = useState<Months>("2");
  const [maxSpan, setMaxSpan] = useState<MaxSpan>("none");
  const [allowClear, setAllowClear] = useState(true);
  const [allowInput, setAllowInput] = useState(true);
  const [needConfirm, setNeedConfirm] = useState(false);
  const [allowSameDay, setAllowSameDay] = useState(true);
  const [presets, setPresets] = useState(false);
  const [required, setRequired] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [range, setRange] = useState<DateRange | null>(DEFAULT_RANGE);
  const [popupOpen, setPopupOpen] = useState(false);

  const state = normalize({
    size,
    numberOfMonths,
    maxSpan,
    allowClear,
    allowInput,
    needConfirm,
    allowSameDay,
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
    setNumberOfMonths(pickRandom(MONTHS));
    setMaxSpan(pickRandom(MAX_SPAN));
    setDisabled(nextDisabled);
    setReadOnly(nextReadOnly);
    setAllowClear(!nextDisabled && !nextReadOnly && pickRandomBool(0.5));
    setAllowInput(!nextDisabled && !nextReadOnly && pickRandomBool(0.7));
    setNeedConfirm(pickRandomBool(0.4));
    setAllowSameDay(pickRandomBool(0.7));
    setPresets(pickRandomBool(0.4));
    setRequired(pickRandomBool());
    setInvalid(!nextDisabled && pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "date-range-picker",
        rows: [
          buildSelectRow({
            id: "size",
            label: "Size",
            value: size,
            options: SIZES,
            onChange: setSize,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "numberOfMonths",
            label: "Months",
            value: numberOfMonths,
            options: MONTHS,
            onChange: setNumberOfMonths,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "maxSpan",
            label: "MaxSpan",
            value: maxSpan,
            options: MAX_SPAN,
            onChange: setMaxSpan,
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
            id: "needConfirm",
            label: "NeedConfirm",
            checked: needConfirm,
            onChange: setNeedConfirm,
          }),
          buildToggleRow({
            id: "allowSameDay",
            label: "AllowSameDay",
            checked: allowSameDay,
            onChange: setAllowSameDay,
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
      numberOfMonths,
      maxSpan,
      state.allowClear,
      state.allowInput,
      state.invalid,
      state.readOnly,
      needConfirm,
      allowSameDay,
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
        numberOfMonths,
        maxSpan,
        allowClear,
        allowInput,
        needConfirm,
        allowSameDay,
        presets,
        required,
        invalid,
        readOnly,
        disabled,
      ]}
      popupOpen={popupOpen}
    >
      <DateRangePicker
        size={state.size}
        numberOfMonths={Number(state.numberOfMonths) as 1 | 2}
        maxSpanDays={state.maxSpan === "none" ? undefined : Number(state.maxSpan)}
        value={range}
        onChange={setRange}
        defaultMonth={DEC_2026}
        allowClear={state.allowClear}
        allowInput={state.allowInput}
        needConfirm={needConfirm}
        allowSameDay={allowSameDay}
        presets={presets ? PRESETS : undefined}
        required={required}
        invalid={state.invalid}
        readOnly={state.readOnly}
        disabled={disabled}
        className="w-full max-w-lg"
      />
    </DocsPlayground>
  );
}
