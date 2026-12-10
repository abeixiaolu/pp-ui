import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { IconSlot } from "../../config/icon-context";
import type { Locale } from "../../config/locales";
import { useFluidHover } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { SelectOptionRow } from "./select-option-row";
import { SelectSelectionFills, buildSelectionRuns } from "./select-selection-fills";
import { isSelectCreateValue } from "./select-utils";
import {
  isOptionGroup,
  type SelectOption,
  type SelectOptionItem,
  type SelectOptionRenderState,
  type SelectPopupPlacement,
  type SelectSize,
} from "./types";

export interface SelectPopupProps extends SelectPopupPlacement {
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
  createOption?: SelectOption | null;
  createLabel?: ReactNode;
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
  createOption,
  createLabel,
  renderOption,
  locale,
  listLabel,
  listLabelledBy,
  onSelectAll,
  onClearAll,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  collisionBoundary,
  collisionPadding,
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
    if (createOption) {
      list.push({ option: createOption, groupKey: null });
    }
    return list;
  }, [filteredItems, createOption]);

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
        disabled={disabled}
        fitContent={!dropdownMatchTriggerWidth}
        registerItem={hover.registerItem}
        renderOption={
          isSelectCreateValue(option.value) && createLabel !== undefined
            ? () => createLabel
            : renderOption
        }
      />
    );
  };

  const showEmpty = !loading && visibleOptionCount === 0 && !createOption;

  return (
    <Combobox.Portal>
      <Combobox.Positioner
        anchor={anchorRef}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionBoundary={collisionBoundary ?? undefined}
        collisionPadding={collisionPadding}
        className={popupPositionerClass}
      >
        <Combobox.Popup
          aria-label={listLabelledBy ? undefined : (listLabel ?? locale.select.placeholder)}
          aria-labelledby={listLabelledBy}
          data-slot="select-popup"
          className={cn(
            "flex max-h-80 flex-col overflow-hidden rounded-pp-lg border border-solid border-edge-normal bg-elevated shadow-pp-lg outline-none",
            popupMotionClass,
            dropdownMatchTriggerWidth ? "w-(--anchor-width)" : "w-max min-w-(--anchor-width) max-w-(--available-width)",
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

          <Combobox.Status
            data-slot="select-loading"
            className={cn(
              "flex items-center justify-center gap-2 text-pp-sm text-assist",
              loading && visibleOptionCount === 0 && !createOption && "px-3 py-6"
            )}
          >
            {loading && visibleOptionCount === 0 && !createOption ? (
              <>
                <IconSlot name="spinner" size={16} className="text-primary" />
                <span>{locale.common.loading}</span>
              </>
            ) : null}
          </Combobox.Status>
          <Combobox.Empty
            data-slot="select-empty"
            className={cn("text-center text-pp-sm text-assist", showEmpty && "px-3 py-6")}
          >
            {showEmpty ? (emptyContent ?? locale.common.empty) : null}
          </Combobox.Empty>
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
            {visibleOptionCount > 0 || createOption
              ? filteredItems.map((item) =>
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
              : null}
            {createOption ? renderOptionRow(createOption) : null}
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
