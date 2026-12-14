import {
  differenceInCalendarDays,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  parse,
  startOfDay,
} from "date-fns";

import type { DatePreset, DateRange, DisabledDateMatcher } from "./types";

export type DatePredicate = (date: Date) => boolean;

/** 判断值是否为合法日期对象。 */
export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && isValid(value);
}

/** 归一到当天零点，避免时分秒影响「按天」比较。 */
export function startOfDaySafe(date: Date): Date {
  return startOfDay(date);
}

/** 两个日期是否为同一天。 */
export function isSameDaySafe(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return Boolean(a && b && isSameDay(a, b));
}

/** 按日历天比较：a 在 b 之前返回 true。 */
export function isDayBefore(a: Date, b: Date): boolean {
  return isBefore(startOfDaySafe(a), startOfDaySafe(b));
}

/** 按日历天比较：a 在 b 之后返回 true。 */
export function isDayAfter(a: Date, b: Date): boolean {
  return isAfter(startOfDaySafe(a), startOfDaySafe(b));
}

/** 按日历天比较的差值（a - b）。 */
export function diffCalendarDays(a: Date, b: Date): number {
  return differenceInCalendarDays(startOfDaySafe(a), startOfDaySafe(b));
}

/** 判断 date 是否落在 [from, to] 闭区间内（按天）。 */
export function isDayWithin(date: Date, from: Date, to: Date): boolean {
  const target = startOfDaySafe(date);
  const start = startOfDaySafe(from);
  const end = startOfDaySafe(to);
  return !isBefore(target, start) && !isAfter(target, end);
}

/**
 * 格式化日期。非法日期或非法格式返回空串，保证渲染安全。
 */
export function formatDate(date: Date | null | undefined, formatStr: string): string {
  if (!isValidDate(date)) return "";
  try {
    return format(date, formatStr);
  } catch {
    return "";
  }
}

/** 输出标准 ISO 日期字符串（`yyyy-MM-dd`），用于隐藏表单字段。 */
export function toISODateValue(date: Date | null | undefined): string {
  return formatDate(date, "yyyy-MM-dd");
}

/**
 * 解析手动输入。支持两种格式：
 * - 与 `format` 对应的标准格式，如 `2026-12-13`
 * - 紧凑数字格式 `yyyyMMdd`，如 `20261213`
 *
 * 输入为空返回 `null`；非法日期返回 `null`。
 */
export function parseDateInput(input: string, formatStr: string): Date | null {
  const text = input.trim();
  if (!text) return null;

  // 紧凑 8 位数字：yyyyMMdd
  if (/^\d{8}$/.test(text)) {
    const year = Number(text.slice(0, 4));
    const month = Number(text.slice(4, 6));
    const day = Number(text.slice(6, 8));
    const candidate = new Date(year, month - 1, day);
    if (
      isValid(candidate) &&
      candidate.getFullYear() === year &&
      candidate.getMonth() === month - 1 &&
      candidate.getDate() === day
    ) {
      return startOfDaySafe(candidate);
    }
    return null;
  }

  // 只要包含字母等非法字符就直接判负，避免 parse 宽松匹配。
  if (/[a-z]/i.test(text)) return null;

  try {
    const parsed = parse(text, formatStr, new Date());
    if (!isValid(parsed)) return null;
    return startOfDaySafe(parsed);
  } catch {
    return null;
  }
}

/** 将单个禁用匹配器转换为逐日谓词。 */
function matcherToPredicate(matcher: DisabledDateMatcher): DatePredicate {
  if (typeof matcher === "function") {
    return (date) => matcher(date);
  }
  const { before, after } = matcher;
  return (date) => {
    if (before && isDayBefore(date, before)) return true;
    if (after && isDayAfter(date, after)) return true;
    return false;
  };
}

/**
 * 汇总基础禁用规则为谓词数组：`disabledDate` 优先，再叠加 `minDate` / `maxDate`。
 * 返回空数组表示没有禁用规则。
 */
export function buildDisabledPredicates(options: {
  disabledDate?: DisabledDateMatcher;
  minDate?: Date;
  maxDate?: Date;
}): DatePredicate[] {
  const predicates: DatePredicate[] = [];
  const { disabledDate, minDate, maxDate } = options;

  if (disabledDate) predicates.push(matcherToPredicate(disabledDate));
  if (isValidDate(minDate)) {
    const min = startOfDaySafe(minDate);
    predicates.push((date) => isBefore(startOfDaySafe(date), min));
  }
  if (isValidDate(maxDate)) {
    const max = startOfDaySafe(maxDate);
    predicates.push((date) => isAfter(startOfDaySafe(date), max));
  }
  return predicates;
}

/**
 * 范围跨度谓词：以 `from` 为基准，超过 `maxSpanDays` 的日期视为禁用。
 * 同一天是否允许（allowSameDay）由选择流程校验，不在此处禁用起点自身。
 */
export function buildSpanPredicate(from: Date, maxSpanDays: number): DatePredicate {
  const base = startOfDaySafe(from);
  return (date) => Math.abs(differenceInCalendarDays(startOfDaySafe(date), base)) > maxSpanDays;
}

/** 任一谓词命中即视为禁用。 */
export function isDisabledBy(date: Date, predicates: DatePredicate[]): boolean {
  return predicates.some((predicate) => predicate(date));
}

/** 合并多组谓词，去重无意义但保证顺序。 */
export function mergePredicates(...groups: DatePredicate[][]): DatePredicate[] {
  return groups.flat();
}

/** 范围是否完整（两端都选）。 */
export function isCompleteRange(
  range: DateRange | null | undefined
): range is { from: Date; to: Date } {
  return Boolean(range && isValidDate(range.from) && isValidDate(range.to));
}

/** 归一化范围，保证 from <= to。任一端缺失时原样返回。 */
export function normalizeRange(range: DateRange | null | undefined): DateRange | null {
  if (!range) return null;
  const { from, to } = range;
  if (!isValidDate(from) || !isValidDate(to)) {
    return { from: from ?? null, to: to ?? null };
  }
  return isDayAfter(from, to)
    ? { from: startOfDaySafe(to), to: startOfDaySafe(from) }
    : { from: startOfDaySafe(from), to: startOfDaySafe(to) };
}

/** 区间跨度（按日历天，含首尾为 diff + 1，此处返回差值）。 */
export function rangeSpanDays(from: Date, to: Date): number {
  return Math.abs(diffCalendarDays(from, to));
}

/** 校验范围是否合法：顺序、同日规则、最大跨度。 */
export function isRangeValid(
  range: DateRange | null | undefined,
  options: { allowSameDay?: boolean; maxSpanDays?: number } = {}
): boolean {
  if (!isCompleteRange(range)) return false;
  const { allowSameDay = true, maxSpanDays } = options;
  if (!allowSameDay && isSameDaySafe(range.from, range.to)) return false;
  if (typeof maxSpanDays === "number" && rangeSpanDays(range.from, range.to) > maxSpanDays) {
    return false;
  }
  return true;
}

/** 解析快捷预设值：函数在调用瞬间求值。 */
export function resolvePresetValue<T>(preset: DatePreset<T>): T {
  return typeof preset.value === "function" ? (preset.value as () => T)() : preset.value;
}
