import type { PickerOption, PickerOptionItem } from "./types";
import { isOptionGroup } from "./types";

export const PICKER_CREATE_VALUE = "\0create";

export function isPickerCreateValue(value: string): boolean {
  return value === PICKER_CREATE_VALUE;
}

export function flattenOptions(items: PickerOptionItem[]): PickerOption[] {
  const result: PickerOption[] = [];
  for (const item of items) {
    if (isOptionGroup(item)) {
      result.push(...item.options);
    } else {
      result.push(item);
    }
  }
  return result;
}

export function defaultFilterOption(option: PickerOption, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    option.label.toLowerCase().includes(normalized) ||
    option.value.toLowerCase().includes(normalized) ||
    (option.description?.toLowerCase().includes(normalized) ?? false)
  );
}

export function normalizeSelectedList(
  value: string | string[] | null | undefined,
  multiple: boolean
): string[] {
  if (multiple) {
    if (Array.isArray(value)) return value;
    return typeof value === "string" ? [value] : [];
  }
  if (typeof value === "string") return [value];
  return [];
}

export function formatCreateLabel(template: string, query: string): string {
  return template.replaceAll("{query}", query);
}

export interface FilterOptions {
  hideSelected: boolean;
  multiple: boolean;
  selectedValueSet: Set<string>;
  enableFilter: boolean;
  filterPredicate: ((option: PickerOption, query: string) => boolean) | undefined;
  currentSearch: string;
}

export function buildFilteredItems(
  options: PickerOptionItem[],
  opts: FilterOptions
): PickerOptionItem[] {
  const { hideSelected, multiple, selectedValueSet, enableFilter, filterPredicate, currentSearch } =
    opts;

  let source = options;

  if (hideSelected && multiple) {
    const next: PickerOptionItem[] = [];
    for (const item of options) {
      if (isOptionGroup(item)) {
        const kept = item.options.filter((opt) => !selectedValueSet.has(opt.value));
        if (kept.length > 0) next.push({ label: item.label, options: kept });
      } else if (!selectedValueSet.has(item.value)) {
        next.push(item);
      }
    }
    source = next;
  }

  if (!enableFilter || !currentSearch.trim()) return source;

  const predicate = filterPredicate ?? defaultFilterOption;
  const result: PickerOptionItem[] = [];
  for (const item of source) {
    if (isOptionGroup(item)) {
      const matched = item.options.filter((opt) => predicate(opt, currentSearch));
      if (matched.length > 0) result.push({ label: item.label, options: matched });
    } else if (predicate(item, currentSearch)) {
      result.push(item);
    }
  }
  return result;
}
