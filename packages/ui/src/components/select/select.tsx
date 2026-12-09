import { forwardRef, useMemo, useRef, useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { useDensity, useLocale } from "../../config/config-provider";
import { PopupShield } from "../../lib/popup";
import { SelectPopup } from "./select-popup";
import { SelectTrigger } from "./select-trigger";
import {
  isOptionGroup,
  type SelectOption,
  type SelectOptionItem,
  type SelectProps,
  type SelectSize,
  type SelectValue,
} from "./types";

function flattenOptions(items: SelectOptionItem[]): SelectOption[] {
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

function defaultFilterOption(option: SelectOption, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    option.label.toLowerCase().includes(normalized) ||
    option.value.toLowerCase().includes(normalized) ||
    (option.description?.toLowerCase().includes(normalized) ?? false)
  );
}

function normalizeSelectedList(value: SelectValue | undefined, multiple: boolean): string[] {
  if (multiple) {
    if (Array.isArray(value)) return value;
    return typeof value === "string" ? [value] : [];
  }
  if (typeof value === "string") return [value];
  return [];
}

const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      className,
      popupClassName,
      options,
      multiple = false,
      value,
      defaultValue,
      onValueChange,
      open,
      defaultOpen = false,
      onOpenChange,
      placeholder,
      size,
      variant = "outline",
      disabled = false,
      invalid = false,
      allowClear = true,
      searchable = false,
      searchValue,
      onSearchChange,
      searchPlaceholder,
      filterOption,
      loading = false,
      emptyContent,
      maxTagCount,
      maxTagPlaceholder,
      maxCount,
      showSelectAll = false,
      leadingIcon,
      renderOption,
      renderValue,
      dropdownHeader,
      dropdownFooter,
      dropdownMatchTriggerWidth = true,
      name,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    },
    ref
  ) => {
    const density = useDensity();
    const locale = useLocale();
    const resolvedSize: SelectSize = size ?? (density === "compact" ? "sm" : "md");
    const resolvedPlaceholder = placeholder ?? locale.select.placeholder;
    const resolvedSearchPlaceholder = searchPlaceholder ?? locale.common.searchPlaceholder;
    const anchorRef = useRef<HTMLDivElement>(null);

    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpenControlled = open !== undefined;
    const currentOpen = isOpenControlled ? open : uncontrolledOpen;

    const [uncontrolledValue, setUncontrolledValue] = useState<SelectValue>(() => {
      if (defaultValue !== undefined) return defaultValue;
      return multiple ? [] : null;
    });
    const isValueControlled = value !== undefined;
    const currentValue = isValueControlled ? value : uncontrolledValue;

    const [uncontrolledSearch, setUncontrolledSearch] = useState("");
    const isSearchControlled = searchValue !== undefined;
    const currentSearch = isSearchControlled ? searchValue : uncontrolledSearch;

    const allOptions = useMemo(() => flattenOptions(options), [options]);
    const optionMap = useMemo(() => {
      const map = new Map<string, SelectOption>();
      for (const option of allOptions) {
        map.set(option.value, option);
      }
      return map;
    }, [allOptions]);

    const filteredItems = useMemo<SelectOptionItem[]>(() => {
      if (!searchable || filterOption === false || !currentSearch.trim()) {
        return options;
      }
      const predicate = typeof filterOption === "function" ? filterOption : defaultFilterOption;
      const result: SelectOptionItem[] = [];
      for (const item of options) {
        if (isOptionGroup(item)) {
          const matched = item.options.filter((opt) => predicate(opt, currentSearch));
          if (matched.length > 0) {
            result.push({ label: item.label, options: matched });
          }
        } else if (predicate(item, currentSearch)) {
          result.push(item);
        }
      }
      return result;
    }, [options, searchable, filterOption, currentSearch]);

    const flatFilteredOptions = useMemo(() => flattenOptions(filteredItems), [filteredItems]);
    const flatFilteredValues = useMemo(
      () => flatFilteredOptions.map((opt) => opt.value),
      [flatFilteredOptions]
    );

    const selectedValues = useMemo(
      () => normalizeSelectedList(currentValue, multiple),
      [currentValue, multiple]
    );
    const selectedValueSet = useMemo(() => new Set(selectedValues), [selectedValues]);
    const selectedOptions = useMemo<SelectOption[]>(
      () => selectedValues.map((val) => optionMap.get(val) ?? { value: val, label: val }),
      [selectedValues, optionMap]
    );

    const selectableVisibleOptions = useMemo(
      () => flatFilteredOptions.filter((opt) => !opt.disabled),
      [flatFilteredOptions]
    );
    const maxReached =
      multiple && maxCount !== undefined && maxCount >= 0 && selectedValues.length >= maxCount;
    const allSelectableSelected =
      selectableVisibleOptions.length > 0 &&
      selectableVisibleOptions.every((opt) => selectedValueSet.has(opt.value));

    const commitValue = (nextValue: SelectValue) => {
      if (!isValueControlled) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    };

    const handleOpenChange = (nextOpen: boolean) => {
      if (!isOpenControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
      if (!nextOpen && searchable) {
        if (!isSearchControlled) {
          setUncontrolledSearch("");
        }
        onSearchChange?.("");
      }
    };

    const handleSearchChange = (nextQuery: string) => {
      if (!isSearchControlled) {
        setUncontrolledSearch(nextQuery);
      }
      onSearchChange?.(nextQuery);
    };

    const handleComboboxValueChange = (nextValue: string | string[] | null) => {
      if (multiple) {
        const nextList = Array.isArray(nextValue) ? nextValue : [];
        if (maxCount !== undefined && maxCount >= 0 && nextList.length > maxCount) {
          commitValue(nextList.slice(0, maxCount));
          return;
        }
        commitValue(nextList);
      } else {
        commitValue(typeof nextValue === "string" ? nextValue : null);
      }
    };

    const handleRemoveTag = (val: string) => {
      if (disabled) return;
      commitValue(selectedValues.filter((item) => item !== val));
    };

    const handleClear = () => {
      if (disabled) return;
      commitValue(multiple ? [] : null);
    };

    const handleSelectAll = () => {
      if (!multiple || disabled) return;
      const merged = new Set(selectedValues);
      for (const opt of selectableVisibleOptions) {
        if (maxCount !== undefined && maxCount >= 0 && merged.size >= maxCount) break;
        merged.add(opt.value);
      }
      commitValue(Array.from(merged));
    };

    const comboboxValue = multiple ? selectedValues : (selectedValues[0] ?? null);

    return (
      <Combobox.Root<string, boolean>
        multiple={multiple}
        items={flatFilteredValues}
        filter={null}
        disabled={disabled}
        name={name}
        open={currentOpen}
        onOpenChange={handleOpenChange}
        value={comboboxValue}
        onValueChange={handleComboboxValueChange}
        inputValue={currentSearch}
        onInputValueChange={handleSearchChange}
        itemToStringLabel={(val) => optionMap.get(val)?.label ?? val}
      >
        <PopupShield open={currentOpen} anchor={anchorRef} />
        <SelectTrigger
          anchorRef={anchorRef}
          triggerRef={ref}
          className={className}
          size={resolvedSize}
          variant={variant}
          open={currentOpen}
          multiple={multiple}
          disabled={disabled}
          invalid={invalid}
          loading={loading}
          allowClear={allowClear}
          placeholder={resolvedPlaceholder}
          leadingIcon={leadingIcon}
          selectedOptions={selectedOptions}
          maxTagCount={maxTagCount}
          maxTagPlaceholder={maxTagPlaceholder}
          renderValue={renderValue}
          locale={locale}
          id={id}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          onRemoveTag={handleRemoveTag}
          onClear={handleClear}
        />
        <SelectPopup
          anchorRef={anchorRef}
          popupClassName={popupClassName}
          size={resolvedSize}
          multiple={multiple}
          searchable={searchable}
          searchPlaceholder={resolvedSearchPlaceholder}
          loading={loading}
          emptyContent={emptyContent}
          showSelectAll={showSelectAll}
          dropdownHeader={dropdownHeader}
          dropdownFooter={dropdownFooter}
          dropdownMatchTriggerWidth={dropdownMatchTriggerWidth}
          filteredItems={filteredItems}
          visibleOptionCount={flatFilteredOptions.length}
          selectedValueSet={selectedValueSet}
          maxReached={maxReached}
          allSelectableSelected={allSelectableSelected}
          hasSelectableOptions={selectableVisibleOptions.length > 0}
          hasSelection={selectedValues.length > 0}
          renderOption={renderOption}
          locale={locale}
          listLabel={ariaLabel}
          listLabelledBy={ariaLabelledBy}
          onSelectAll={handleSelectAll}
          onClearAll={handleClear}
        />
      </Combobox.Root>
    );
  }
);

Select.displayName = "Select";

export { Select };
export { selectTriggerVariants, selectTagVariants, selectOptionVariants } from "./variants";
export type {
  SelectOption,
  SelectOptionGroup,
  SelectOptionItem,
  SelectOptionRenderState,
  SelectProps,
  SelectSize,
  SelectValue,
  SelectVariant,
} from "./types";
