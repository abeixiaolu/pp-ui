import { forwardRef, useMemo, useRef, useState, type ReactNode } from "react";
import { Combobox } from "@base-ui/react/combobox";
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
import { SelectTrigger } from "./select-trigger";
import {
  type SelectOption,
  type SelectProps,
  type SelectSize,
  type SelectValue,
} from "./types";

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
      for (const option of allOptions) map.set(option.value, option);
      return map;
    }, [allOptions]);

    const selectedValues = useMemo(
      () => normalizeSelectedList(currentValue, multiple),
      [currentValue, multiple]
    );
    const selectedValueSet = useMemo(() => new Set(selectedValues), [selectedValues]);
    const selectedOptions = useMemo<SelectOption[]>(
      () => selectedValues.map((val) => optionMap.get(val) ?? { value: val, label: val }),
      [selectedValues, optionMap]
    );

    const filteredItems = useMemo(
      () =>
        buildFilteredItems(options, {
          hideSelected,
          multiple,
          selectedValueSet,
          enableFilter: searchable,
          filterPredicate: typeof filterOption === "function" ? filterOption : undefined,
          currentSearch,
        }),
      [options, hideSelected, multiple, selectedValueSet, searchable, filterOption, currentSearch]
    );

    const flatFilteredOptions = useMemo(() => flattenOptions(filteredItems), [filteredItems]);
    const query = currentSearch.trim();
    const createOption = useMemo<SelectOption | null>(() => {
      if (!onCreate || !searchable || query === "") return null;
      const lower = query.toLocaleLowerCase();
      if (allOptions.some((opt) => opt.label.toLocaleLowerCase() === lower)) return null;
      return { value: PICKER_CREATE_VALUE, label: query };
    }, [onCreate, searchable, query, allOptions]);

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

    const commitValue = (nextValue: SelectValue) => {
      if (!isValueControlled) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
    };

    const handleOpenChange = (nextOpen: boolean) => {
      if (!isOpenControlled) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
      if (!nextOpen && searchable) {
        if (!isSearchControlled) setUncontrolledSearch("");
        onSearchChange?.("");
      }
    };

    const handleSearchChange = (nextQuery: string) => {
      if (!isSearchControlled) setUncontrolledSearch(nextQuery);
      onSearchChange?.(nextQuery);
    };

    const resolveCreated = (raw: SelectOption | string | void): string | null => {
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
        highlightItemOnHover={false}
        itemToStringLabel={(val) =>
          isPickerCreateValue(val) ? query : (optionMap.get(val)?.label ?? val)
        }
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
        <PickerPopup
          anchorRef={anchorRef}
          popupClassName={popupClassName}
          size={resolvedSize}
          multiple={multiple}
          withSearch={searchable}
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
          createOption={createOption}
          createLabel={resolvedCreateLabel}
          renderOption={renderOption}
          locale={locale}
          listLabel={ariaLabel}
          listLabelledBy={ariaLabelledBy}
          slotPrefix="select"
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
      </Combobox.Root>
    );
  }
);

Select.displayName = "Select";

export { Select };
export { selectTriggerVariants, selectTheme } from "./theme";
export type {
  SelectOption,
  SelectOptionGroup,
  SelectOptionItem,
  SelectOptionRenderState,
  SelectPopupPlacement,
  SelectProps,
  SelectSize,
  SelectAlign,
  SelectSide,
  SelectValue,
  SelectVariant,
} from "./types";
