import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { IconSlot } from "../../config/icon-context";
import type { Locale } from "../../config/locales";
import { useFluidHover, useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { SelectSelectionFills, buildSelectionRuns } from "./select-selection-fills";
import {
  isOptionGroup,
  type SelectOption,
  type SelectOptionItem,
  type SelectOptionRenderState,
  type SelectSize,
} from "./types";
import { selectOptionVariants } from "./variants";

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-primary"
    >
      <path
        d="M3.5 8.2L6.6 11.3L12.5 5"
        pathLength={1}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pp-check-draw"
      />
    </svg>
  );
}

interface SelectOptionRowProps {
  option: SelectOption;
  index: number;
  size: SelectSize;
  selected: boolean;
  disabled: boolean;
  registerItem: (index: number, element: HTMLElement | null) => void;
  renderOption?: (option: SelectOption, state: SelectOptionRenderState) => ReactNode;
}

function SelectOptionRow({
  option,
  index,
  size,
  selected,
  disabled,
  registerItem,
  renderOption,
}: SelectOptionRowProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  useRegisterFluidHoverItem(registerItem, index, itemRef);

  return (
    <Combobox.Item
      ref={itemRef}
      value={option.value}
      disabled={disabled}
      data-slot="select-option"
      className={selectOptionVariants({ size })}
    >
      {renderOption ? (
        renderOption(option, { selected, highlighted: false, disabled })
      ) : (
        <>
          <span className="flex min-w-0 flex-1 items-center gap-2">
            {option.icon ? (
              <span aria-hidden="true" className="inline-flex shrink-0 items-center [&>svg]:size-4">
                {option.icon}
              </span>
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{option.label}</span>
              {option.description ? (
                <span className="truncate text-pp-sm font-normal text-assist">
                  {option.description}
                </span>
              ) : null}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-2">
            {option.meta ? (
              <span className="text-pp-sm font-normal text-assist tabular-nums">{option.meta}</span>
            ) : null}
            <Combobox.ItemIndicator className="inline-flex items-center">
              <CheckIcon />
            </Combobox.ItemIndicator>
          </span>
        </>
      )}
    </Combobox.Item>
  );
}

export interface SelectPopupProps {
  anchorRef: RefObject<HTMLDivElement | null>;
  popupClassName?: string;
  size: SelectSize;
  multiple: boolean;
  searchable: boolean;
  searchPlaceholder: string;
  loading: boolean;
  emptyContent?: ReactNode;
  showSelectAll: boolean;
  dropdownHeader?: ReactNode;
  dropdownFooter?: ReactNode;
  dropdownMatchTriggerWidth: boolean;
  filteredItems: SelectOptionItem[];
  visibleOptionCount: number;
  selectedValueSet: Set<string>;
  maxReached: boolean;
  allSelectableSelected: boolean;
  hasSelectableOptions: boolean;
  hasSelection: boolean;
  renderOption?: (option: SelectOption, state: SelectOptionRenderState) => ReactNode;
  locale: Locale;
  listLabel?: string;
  listLabelledBy?: string;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export function SelectPopup({
  anchorRef,
  popupClassName,
  size,
  multiple,
  searchable,
  searchPlaceholder,
  loading,
  emptyContent,
  showSelectAll,
  dropdownHeader,
  dropdownFooter,
  dropdownMatchTriggerWidth,
  filteredItems,
  visibleOptionCount,
  selectedValueSet,
  maxReached,
  allSelectableSelected,
  hasSelectableOptions,
  hasSelection,
  renderOption,
  locale,
  listLabel,
  listLabelledBy,
  onSelectAll,
  onClearAll,
}: SelectPopupProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, { isItemDisabled: isDisabledRow });

  const flatVisibleOptions = useMemo(() => {
    const list: Array<{ option: SelectOption; groupKey: string | null }> = [];
    for (const item of filteredItems) {
      if (isOptionGroup(item)) {
        for (const opt of item.options) {
          list.push({ option: opt, groupKey: item.label });
        }
      } else {
        list.push({ option: item, groupKey: null });
      }
    }
    return list;
  }, [filteredItems]);

  const optionIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    flatVisibleOptions.forEach((entry, idx) => {
      map.set(entry.option.value, idx);
    });
    return map;
  }, [flatVisibleOptions]);

  const selectedIndices = useMemo(() => {
    const indices: number[] = [];
    flatVisibleOptions.forEach((entry, idx) => {
      if (selectedValueSet.has(entry.option.value)) indices.push(idx);
    });
    return indices;
  }, [flatVisibleOptions, selectedValueSet]);

  const groupKeys = useMemo(
    () => flatVisibleOptions.map((entry) => entry.groupKey),
    [flatVisibleOptions]
  );

  const selectionRuns = useMemo(
    () => buildSelectionRuns(selectedIndices, groupKeys),
    [selectedIndices, groupKeys]
  );

  const renderOptionRow = (option: SelectOption) => {
    const index = optionIndexMap.get(option.value) ?? 0;
    const selected = selectedValueSet.has(option.value);
    const disabled = Boolean(option.disabled) || (multiple && maxReached && !selected);

    return (
      <SelectOptionRow
        key={option.value}
        option={option}
        index={index}
        size={size}
        selected={selected}
        disabled={disabled}
        registerItem={hover.registerItem}
        renderOption={renderOption}
      />
    );
  };

  return (
    <Combobox.Portal>
      <Combobox.Positioner
        anchor={anchorRef}
        side="bottom"
        align="start"
        sideOffset={4}
        className={popupPositionerClass}
      >
        <Combobox.Popup
          aria-label={listLabelledBy ? undefined : (listLabel ?? locale.select.placeholder)}
          aria-labelledby={listLabelledBy}
          data-slot="select-popup"
          className={cn(
            "flex max-h-80 flex-col overflow-hidden rounded-pp-md border border-solid border-edge-normal bg-elevated shadow-pp-lg outline-none",
            popupMotionClass,
            dropdownMatchTriggerWidth ? "w-(--anchor-width)" : "min-w-(--anchor-width)",
            popupClassName
          )}
        >
          {dropdownHeader ? (
            <div
              data-slot="select-header"
              className="border-b border-solid border-separate-line px-3 py-2 text-pp-sm text-normal"
            >
              {dropdownHeader}
            </div>
          ) : null}

          {searchable ? (
            <div
              data-slot="select-search"
              className="flex items-center gap-2 border-b border-solid border-separate-line px-3 py-2"
            >
              <IconSlot name="search" size={14} className="text-assist" />
              <Combobox.Input
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full min-w-0 bg-transparent text-pp-md text-main outline-none placeholder:text-assist pointer-coarse:text-[16px]"
              />
            </div>
          ) : null}

          {multiple && showSelectAll ? (
            <div
              data-slot="select-actions"
              className="flex items-center justify-between border-b border-solid border-separate-line px-3 py-1.5 text-pp-sm"
            >
              <button
                type="button"
                disabled={!hasSelectableOptions || allSelectableSelected}
                onClick={onSelectAll}
                className="cursor-pointer font-medium text-primary transition-colors duration-100 hover:text-primary-hover disabled:cursor-not-allowed disabled:text-disable"
              >
                {locale.select.selectAll}
              </button>
              <button
                type="button"
                disabled={!hasSelection}
                onClick={onClearAll}
                className="cursor-pointer text-assist transition-colors duration-100 hover:text-main disabled:cursor-not-allowed disabled:text-disable"
              >
                {locale.select.clearAll}
              </button>
            </div>
          ) : null}

          <Combobox.List
            ref={listRef}
            aria-label={listLabel}
            data-slot="select-list"
            data-pointer-hover={hover.activeIndex !== null ? "" : undefined}
            className="group/select-list relative flex flex-1 flex-col gap-0.5 overflow-y-auto p-1 outline-none"
            {...hover.handlers}
          >
            <SelectSelectionFills
              runs={selectionRuns}
              itemRects={hover.itemRects}
              isMeasured={hover.isMeasured}
            />
            <FluidHoverHighlight
              activeIndex={hover.activeIndex}
              itemRects={hover.itemRects}
              isMeasured={hover.isMeasured}
              session={hover.session}
              className="rounded-pp-xs bg-fill-hover"
            />
            {loading && visibleOptionCount === 0 ? (
              <div
                data-slot="select-loading"
                className="flex items-center justify-center gap-2 px-3 py-6 text-pp-sm text-assist"
              >
                <IconSlot name="spinner" size={16} className="text-primary" />
                <span>{locale.common.loading}</span>
              </div>
            ) : visibleOptionCount === 0 ? (
              <div
                data-slot="select-empty"
                className="px-3 py-6 text-center text-pp-sm text-assist"
              >
                {emptyContent ?? locale.common.empty}
              </div>
            ) : (
              filteredItems.map((item) =>
                isOptionGroup(item) ? (
                  <Combobox.Group
                    key={item.label}
                    data-slot="select-group"
                    className="flex flex-col gap-0.5 py-1 first:pt-0"
                  >
                    <Combobox.GroupLabel
                      data-slot="select-group-label"
                      className="px-2.5 py-1 text-pp-sm font-medium text-assist"
                    >
                      {item.label}
                    </Combobox.GroupLabel>
                    {item.options.map(renderOptionRow)}
                  </Combobox.Group>
                ) : (
                  renderOptionRow(item)
                )
              )
            )}
          </Combobox.List>

          {dropdownFooter ? (
            <div
              data-slot="select-footer"
              className="border-t border-solid border-separate-line px-3 py-2 text-pp-sm text-assist"
            >
              {dropdownFooter}
            </div>
          ) : null}
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}
