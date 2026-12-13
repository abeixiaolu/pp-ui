"use client";

import { useCallback, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type SelectSize,
  type SelectVariant,
} from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const VARIANTS: SelectVariant[] = ["outlined", "filled", "borderless", "underlined"];
const SIZES: SelectSize[] = ["sm", "md", "lg"];

const PAYOUT_CYCLES = [
  { value: "t1", label: "T+1 到账" },
  { value: "t7", label: "T+7 到账" },
  { value: "manual", label: "人工结算" },
];

type PlaygroundState = {
  variant: SelectVariant;
  size: SelectSize;
  allowClear: boolean;
  loading: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
};

/**
 * 互斥规则：禁用 / 只读时不展示清除按钮，禁用时加载态也无意义。
 * 预览、代码与开关状态统一使用归一化结果，避免出现「开了却看不到」。
 */
function normalize(state: PlaygroundState): PlaygroundState {
  const { disabled, readOnly } = state;
  return {
    ...state,
    readOnly: disabled ? false : readOnly,
    allowClear: state.allowClear && !disabled && !readOnly,
    loading: state.loading && !disabled,
  };
}

function buildCode({
  variant,
  size,
  allowClear,
  loading,
  disabled,
  readOnly,
  invalid,
}: PlaygroundState) {
  const rootAttrs = [
    "  items={cycles}",
    "  value={value}",
    "  onValueChange={setValue}",
    ...(disabled ? ["  disabled"] : []),
    ...(readOnly ? ["  readOnly"] : []),
  ];
  const triggerAttrs = [
    `    variant="${variant}"`,
    `    size="${size}"`,
    '    aria-label="结算周期"',
    ...(allowClear ? ["    allowClear"] : []),
    ...(loading ? ["    loading"] : []),
    ...(invalid ? ['    aria-invalid="true"'] : []),
  ];

  return `const cycles = [
  { value: "t1", label: "T+1 到账" },
  { value: "t7", label: "T+7 到账" },
  { value: "manual", label: "人工结算" },
];
const [value, setValue] = useState<string | null>("t1");

<Select
${rootAttrs.join("\n")}
>
  <SelectTrigger
${triggerAttrs.join("\n")}
  >
    <SelectValue placeholder="请选择结算周期" />
  </SelectTrigger>
  <SelectContent>
    {cycles.map((item) => (
      <SelectItem key={item.value} value={item.value}>
        {item.label}
      </SelectItem>
    ))}
  </SelectContent>
</Select>`;
}

export function SelectPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<SelectVariant>("outlined");
  const [size, setSize] = useState<SelectSize>("md");
  const [allowClear, setAllowClear] = useState(true);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [value, setValue] = useState<string | null>("t1");
  const [popupOpen, setPopupOpen] = useState(false);

  const state = normalize({ variant, size, allowClear, loading, disabled, readOnly, invalid });
  const code = buildCode(state);

  // 开启清除时若值已被清空，恢复默认值，保证清除按钮可见
  const restoreValue = useCallback(() => setValue((current) => current ?? "t1"), []);
  const handleAllowClear = useCallback(
    (next: boolean) => {
      setAllowClear(next);
      if (next) restoreValue();
    },
    [restoreValue]
  );

  const handleShuffle = useCallback(() => {
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    const nextAllowClear = pickRandomBool(0.5);
    setAllowClear(nextAllowClear);
    if (nextAllowClear) restoreValue();
    setLoading(pickRandomBool());
    setDisabled(pickRandomBool());
    setReadOnly(pickRandomBool());
    setInvalid(pickRandomBool());
  }, [restoreValue]);

  const sections: PlaygroundSection[] = [
    {
      id: "select",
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
          label: "Allow clear",
          checked: state.allowClear,
          onChange: handleAllowClear,
          disabled: disabled || readOnly,
        }),
        buildToggleRow({
          id: "loading",
          label: "Loading",
          checked: state.loading,
          onChange: setLoading,
          disabled,
        }),
        buildToggleRow({
          id: "disabled",
          label: "Disabled",
          checked: disabled,
          onChange: setDisabled,
        }),
        buildToggleRow({
          id: "readOnly",
          label: "Read only",
          checked: state.readOnly,
          onChange: setReadOnly,
          disabled,
        }),
        buildToggleRow({ id: "invalid", label: "Invalid", checked: invalid, onChange: setInvalid }),
      ],
    },
  ];

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, size, allowClear, loading, disabled, readOnly, invalid]}
      popupOpen={popupOpen}
    >
      <Select
        items={PAYOUT_CYCLES}
        value={value}
        onValueChange={setValue}
        disabled={state.disabled}
        readOnly={state.readOnly}
      >
        <SelectTrigger
          variant={state.variant}
          size={state.size}
          aria-label="结算周期"
          allowClear={state.allowClear}
          loading={state.loading}
          aria-invalid={state.invalid ? "true" : undefined}
          className="min-w-56"
        >
          <SelectValue placeholder="请选择结算周期" />
        </SelectTrigger>
        <SelectContent>
          {PAYOUT_CYCLES.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </DocsPlayground>
  );
}
