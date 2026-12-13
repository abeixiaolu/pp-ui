"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";
import {
  ControlRow,
  RAIL_SELECT_TRIGGER_CLASS,
  ToggleRow,
  type PlaygroundRow,
} from "@/components/property-rail";

/**
 * 构造 Playground 属性栏里的 Select 行（ControlRow + Select），
 * 供各组件 Playground 复用，避免重复拷贝同一段 Select 结构。
 */
export function buildSelectRow<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  onOpenChange,
}: {
  id: string;
  label: string;
  value: T;
  options: readonly T[];
  onChange: (next: T) => void;
  onOpenChange: (open: boolean) => void;
}): PlaygroundRow {
  const items = options.map((item) => ({ value: item, label: item }));

  return {
    id,
    label,
    valueText: value,
    render: () => (
      <ControlRow label={label}>
        <Select
          items={items}
          value={value}
          onOpenChange={onOpenChange}
          onValueChange={(next) => {
            if (next) onChange(next as T);
          }}
        >
          <SelectTrigger size="sm" aria-label={label} className={RAIL_SELECT_TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            {options.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ControlRow>
    ),
  };
}

/** 构造 Playground 属性栏里的开关行（ToggleRow） */
export function buildToggleRow({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}): PlaygroundRow {
  return {
    id,
    label,
    valueText: String(checked),
    disabled,
    render: () => (
      <ToggleRow
        label={label}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        aria-label={label}
      />
    ),
  };
}
