import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { IconSlot } from "../../config/icon-context";
import type { Locale } from "../../config/locales";
import { useFluidHover } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { ScrollArea } from "../scroll-area";
import { PickerLoadMore } from "./picker-load-more";
import { SelectOptionRow } from "./select-option-row";
import { SelectSelectionFills, buildSelectionRuns } from "./select-selection-fills";
import { isSelectCreateValue } from "./select-utils";
import { selectTheme } from "./theme";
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
  slotPrefix?: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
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
  slotPrefix = "select",
  hasMore = false,
  loadingMore = false,
  onLoadMore,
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
  const slots = selectTheme({ size, matchTriggerWidth: dropdownMatchTriggerWidth });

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
          data-slot={`${slotPrefix}-popup`}
          className={cn(slots.popup(), popupMotionClass, popupClassName)}
        >
          {dropdownHeader ? (
            <div
              data-slot={`${slotPrefix}-header`}
              className={slots.header()}
            >
              {dropdownHeader}
            </div>
          ) : null}

          {searchable ? (
            <div
              data-slot={`${slotPrefix}-search`}
              className={slots.search()}
            >
              <IconSlot name="search" size={14} className="text-assist" />
              <Combobox.Input
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className={slots.searchInput()}
              />
            </div>
          ) : null}

          {multiple && showSelectAll ? (
            <div
              data-slot={`${slotPrefix}-actions`}
              className={slots.actions()}
            >
              <button
                type="button"
                disabled={!hasSelectableOptions || allSelectableSelected}
                onClick={onSelectAll}
                className={slots.actionSelectAll()}
              >
                {locale.select.selectAll}
              </button>
              <button
                type="button"
                disabled={!hasSelection}
                onClick={onClearAll}
                className={slots.actionClearAll()}
              >
                {locale.select.clearAll}
              </button>
            </div>
          ) : null}

          <Combobox.Status
            data-slot={`${slotPrefix}-loading`}
            className={cn(
              slots.loading(),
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
            data-slot={`${slotPrefix}-empty`}
            className={cn(slots.empty(), showEmpty && "px-3 py-6")}
          >
            {showEmpty ? (emptyContent ?? locale.common.empty) : null}
          </Combobox.Empty>
          <div data-slot={`${slotPrefix}-scroll`} className={slots.scrollArea()}>
            <ScrollArea
              className="min-h-0 size-full flex-1"
              viewportClassName={slots.scrollViewport()}
            >
              <Combobox.List
                ref={listRef}
                aria-label={listLabel}
                data-slot={`${slotPrefix}-list`}
                data-pointer-hover={hover.activeIndex !== null ? "" : undefined}
                className={slots.list()}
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
                  className={slots.hoverHighlight()}
                />
                {visibleOptionCount > 0 || createOption
                  ? filteredItems.map((item) =>
                      isOptionGroup(item) ? (
                        <Combobox.Group
                          key={item.label}
                          data-slot={`${slotPrefix}-group`}
                          className={slots.group()}
                        >
                          <Combobox.GroupLabel
                            data-slot={`${slotPrefix}-group-label`}
                            className={slots.groupLabel()}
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
                <PickerLoadMore
                  size={size}
                  slotPrefix={slotPrefix}
                  enabled={Boolean(hasMore && onLoadMore)}
                  loadingMore={loadingMore}
                  onLoadMore={onLoadMore}
                />
              </Combobox.List>
            </ScrollArea>
          </div>

          {dropdownFooter ? (
            <div
              data-slot={`${slotPrefix}-footer`}
              className={slots.footer()}
            >
              {dropdownFooter}
            </div>
          ) : null}
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}
