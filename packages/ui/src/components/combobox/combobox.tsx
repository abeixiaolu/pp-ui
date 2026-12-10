import { forwardRef, useMemo, useRef, useState, type ReactNode } from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useDensity, useLocale } from "../../config/config-provider";
import { PopupShield } from "../../lib/popup";
import {
  PICKER_CREATE_VALUE,
  buildFilteredItems,
  flattenOptions,
  formatCreateLabel,
  isPickerCreateValue,
  normalizeSelectedList,
  PickerPopup,
} from "../picker";
import { ComboboxField } from "./combobox-field";
import type {
  ComboboxOption,
  ComboboxProps,
  ComboboxSize,
  ComboboxValue,
} from "./types";

const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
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
      searchValue,
      onSearchChange,
      filterOption,
      loading = false,
      emptyContent,
      maxTagCount,
      maxTagPlaceholder,
      maxCount,
      showSelectAll = false,
      leadingIcon,
      renderOption,
      dropdownHeader,
      dropdownFooter,
      dropdownMatchTriggerWidth = true,
      onCreate,
      createLabel,
      hideSelected = false,
      hasMore = false,
      loadingMore = false,
      onLoadMore,
      side,
      align,
      sideOffset,
      collisionBoundary,
      collisionPadding,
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
    const resolvedSize: ComboboxSize = size ?? (density === "compact" ? "sm" : "md");
    const resolvedPlaceholder = placeholder ?? locale.select.placeholder;
    const anchorRef = useRef<HTMLDivElement>(null);

    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpenControlled = open !== undefined;
    const currentOpen = isOpenControlled ? open : uncontrolledOpen;

    const [uncontrolledValue, setUncontrolledValue] = useState<ComboboxValue>(() => {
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
      const map = new Map<string, ComboboxOption>();
      for (const option of allOptions) map.set(option.value, option);
      return map;
    }, [allOptions]);

    const selectedValues = useMemo(
      () => normalizeSelectedList(currentValue, multiple),
      [currentValue, multiple]
    );
    const selectedValueSet = useMemo(() => new Set(selectedValues), [selectedValues]);
    const selectedOptions = useMemo<ComboboxOption[]>(
      () => selectedValues.map((val) => optionMap.get(val) ?? { value: val, label: val }),
      [selectedValues, optionMap]
    );

    const filteredItems = useMemo(
      () =>
        buildFilteredItems(options, {
          hideSelected,
          multiple,
          selectedValueSet,
          enableFilter: filterOption !== false,
          filterPredicate: typeof filterOption === "function" ? filterOption : undefined,
          currentSearch,
        }),
      [options, hideSelected, multiple, selectedValueSet, filterOption, currentSearch]
    );

    const flatFilteredOptions = useMemo(() => flattenOptions(filteredItems), [filteredItems]);
    const query = currentSearch.trim();
    const createOption = useMemo<ComboboxOption | null>(() => {
      if (!onCreate || query === "") return null;
      const lower = query.toLocaleLowerCase();
      if (allOptions.some((opt) => opt.label.toLocaleLowerCase() === lower)) return null;
      return { value: PICKER_CREATE_VALUE, label: query };
    }, [onCreate, query, allOptions]);

    const resolvedCreateLabel: ReactNode | undefined = createOption
      ? (createLabel?.(query) ?? formatCreateLabel(locale.select.create, query))
      : undefined;

    const flatFilteredValues = useMemo(() => {
      const values = flatFilteredOptions.map((opt) => opt.value);
      if (createOption) values.push(createOption.value);
      return values;
    }, [flatFilteredOptions, createOption]);

    const selectableVisibleOptions = useMemo(
      () => flatFilteredOptions.filter((opt) => !opt.disabled),
      [flatFilteredOptions]
    );
    const maxReached =
      multiple && maxCount !== undefined && maxCount >= 0 && selectedValues.length >= maxCount;
    const allSelectableSelected =
      selectableVisibleOptions.length > 0 &&
      selectableVisibleOptions.every((opt) => selectedValueSet.has(opt.value));

    const commitValue = (nextValue: ComboboxValue) => {
      if (!isValueControlled) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
    };

    const handleOpenChange = (nextOpen: boolean) => {
      if (!isOpenControlled) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
      if (!nextOpen) {
        if (!isSearchControlled) setUncontrolledSearch("");
        onSearchChange?.("");
      }
    };

    const handleSearchChange = (nextQuery: string) => {
      if (!isSearchControlled) setUncontrolledSearch(nextQuery);
      onSearchChange?.(nextQuery);
    };

    const resolveCreated = (raw: ComboboxOption | string | void): string | null => {
      if (raw == null) return null;
      return typeof raw === "string" ? raw : raw.value;
    };

    const handleComboboxValueChange = (nextValue: string | string[] | null) => {
      if (multiple) {
        const nextList = Array.isArray(nextValue) ? nextValue : [];
        if (nextList.some(isPickerCreateValue)) {
          const made = resolveCreated(onCreate?.(query));
          const without = nextList.filter((item) => !isPickerCreateValue(item));
          const merged = made == null ? without : [...without, made];
          commitValue(
            maxCount !== undefined && maxCount >= 0 && merged.length > maxCount
              ? merged.slice(0, maxCount)
              : merged
          );
          return;
        }
        commitValue(
          maxCount !== undefined && maxCount >= 0 && nextList.length > maxCount
            ? nextList.slice(0, maxCount)
            : nextList
        );
      } else if (typeof nextValue === "string" && isPickerCreateValue(nextValue)) {
        commitValue(resolveCreated(onCreate?.(query)));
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
      if (!isSearchControlled) setUncontrolledSearch("");
      onSearchChange?.("");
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
      <BaseCombobox.Root<string, boolean>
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
        highlightItemOnHover={false}
        itemToStringLabel={(val) =>
          isPickerCreateValue(val) ? query : (optionMap.get(val)?.label ?? val)
        }
      >
        <PopupShield open={currentOpen} anchor={anchorRef} />
        <ComboboxField
          anchorRef={anchorRef}
          inputRef={ref}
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
          locale={locale}
          id={id}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          onRemoveTag={handleRemoveTag}
          onClear={handleClear}
        />
        <PickerPopup
          anchorRef={anchorRef}
          popupClassName={popupClassName}
          size={resolvedSize}
          multiple={multiple}
          withSearch={false}
          searchPlaceholder={locale.common.searchPlaceholder}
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
          createOption={createOption}
          createLabel={resolvedCreateLabel}
          renderOption={renderOption}
          locale={locale}
          listLabel={ariaLabel}
          listLabelledBy={ariaLabelledBy}
          slotPrefix="combobox"
          hasMore={hasMore}
          loadingMore={loadingMore}
          onLoadMore={onLoadMore}
          onSelectAll={handleSelectAll}
          onClearAll={handleClear}
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
        />
      </BaseCombobox.Root>
    );
  }
);

Combobox.displayName = "Combobox";

export { Combobox };
export { comboboxTheme } from "./theme";
export type {
  ComboboxAlign,
  ComboboxOption,
  ComboboxOptionItem,
  ComboboxOptionRenderState,
  ComboboxProps,
  ComboboxSide,
  ComboboxSize,
  ComboboxValue,
  ComboboxVariant,
} from "./types";
