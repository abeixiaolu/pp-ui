import type { SelectOption, SelectOptionItem, SelectProps, SelectValue } from "./types";
import { isOptionGroup } from "./types";

export const SELECT_CREATE_VALUE = "\0create";

export function isSelectCreateValue(value: string): boolean {
  return value === SELECT_CREATE_VALUE;
}

export function flattenOptions(items: SelectOptionItem[]): SelectOption[] {
  const result: SelectOption[] = [];
  for (const item of items) {
    if (isOptionGroup(item)) {
      result.push(...item.options);
    } else {
      result.push(item);
    }
  }
  return result;
}

export function defaultFilterOption(option: SelectOption, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    option.label.toLowerCase().includes(normalized) ||
    option.value.toLowerCase().includes(normalized) ||
    (option.description?.toLowerCase().includes(normalized) ?? false)
  );
}

export function normalizeSelectedList(value: SelectValue | undefined, multiple: boolean): string[] {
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

export function buildFilteredItems(
  options: SelectOptionItem[],
  opts: {
    hideSelected: boolean;
    multiple: boolean;
    selectedValueSet: Set<string>;
    searchable: boolean;
    filterOption: SelectProps["filterOption"];
    currentSearch: string;
  }
): SelectOptionItem[] {
  const { hideSelected, multiple, selectedValueSet, searchable, filterOption, currentSearch } = opts;
  let source = options;
  if (hideSelected && multiple) {
    const next: SelectOptionItem[] = [];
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
  if (!searchable || filterOption === false || !currentSearch.trim()) return source;
  const predicate = typeof filterOption === "function" ? filterOption : defaultFilterOption;
  const result: SelectOptionItem[] = [];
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
