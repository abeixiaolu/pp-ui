import type { ReactNode } from "react";

/**
 * 日期区间。`null` 表示该端点未选择。
 * @zh 日期区间，`from` / `to` 为 `null` 表示未选择。
 */
export interface DateRange {
  from: Date | null;
  to: Date | null;
}

/**
 * 快捷预设。`value` 传函数时会在点击瞬间求值，避免跨零点后过期。
 * @zh 快捷预设项，函数值在点击时求值。
 */
export interface DatePreset<T> {
  label: ReactNode;
  value: T | (() => T);
}

/** 选择粒度。第一阶段仅实现 `day`，其余为类型预留。 */
export type DateGranularity = "day" | "week" | "month" | "quarter" | "year";

/**
 * 禁用日期规则：函数逐日判断，或 `{ before, after }` 区间（开区间）。
 * @zh 禁用日期匹配器。
 */
export type DisabledDateMatcher = ((date: Date) => boolean) | { before?: Date; after?: Date };

/** 日期选择组件共用的基础属性。 */
export interface BaseDatePickerProps {
  // 表单与状态（对齐 Base UI Field）
  name?: string;
  id?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  size?: "sm" | "md" | "lg";
  placeholder?: string;

  // 浮层受控（透传给 Base UI Popover）
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  portalContainer?: HTMLElement | null;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;

  // 格式化与本地化
  format?: string; // 默认 'yyyy-MM-dd'
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 默认 1（周一）
  defaultMonth?: Date;

  // 交互与禁用
  allowClear?: boolean; // 默认 true
  allowInput?: boolean; // 默认 true
  disabledDate?: DisabledDateMatcher;
  minDate?: Date;
  maxDate?: Date;

  // 扩展插槽
  renderCell?: (
    date: Date,
    state: { selected: boolean; disabled: boolean; today: boolean }
  ) => ReactNode;
  renderFooter?: () => ReactNode;

  // 样式与兜底透传
  className?: string;
  popupClassName?: string;
  popoverProps?: Record<string, unknown>;
}

/** 单日期选择器属性。 */
export interface DatePickerProps extends BaseDatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  granularity?: DateGranularity; // 第一阶段默认实现 'day'，预留类型扩展
  presets?: DatePreset<Date>[];
  showToday?: boolean;
}

/** 日期范围选择器属性。 */
export interface DateRangePickerProps extends Omit<BaseDatePickerProps, "placeholder"> {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange | null) => void;
  placeholder?: [string, string]; // 默认 ['开始日期', '结束日期']
  numberOfMonths?: 1 | 2; // 默认 2
  presets?: DatePreset<DateRange>[];
  maxSpanDays?: number;
  allowSameDay?: boolean; // 默认 true
  needConfirm?: boolean; // 默认 false
}
