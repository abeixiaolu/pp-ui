"use client";

import type { ReactNode, RefObject } from "react";
import { Combobox } from "@base-ui/react/combobox";
import type { Locale } from "../../config/locales";
import { cn } from "../../lib/cn";
import {
  isOptionGroup,
  type SelectOption,
  type SelectOptionItem,
  type SelectOptionRenderState,
  type SelectSize,
} from "./types";
import { selectOptionVariants } from "./variants";

function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-assist"
    >
      <circle cx="7.25" cy="7.25" r="4.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.75 10.75L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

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
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 animate-spin text-primary"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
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
  const renderOptionRow = (option: SelectOption) => {
    const selected = selectedValueSet.has(option.value);
    const disabled = Boolean(option.disabled) || (multiple && maxReached && !selected);

    return (
      <Combobox.Item
        key={option.value}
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
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 items-center [&>svg]:size-4"
                >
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
                <span className="text-pp-sm font-normal text-assist tabular-nums">
                  {option.meta}
                </span>
              ) : null}
              <Combobox.ItemIndicator className="inline-flex items-center">
                <CheckIcon />
              </Combobox.ItemIndicator>
            </span>
          </>
        )}
      </Combobox.Item>
    );
  };

  return (
    <Combobox.Portal>
      <Combobox.Positioner
        anchor={anchorRef}
        side="bottom"
        align="start"
        sideOffset={4}
        className="z-50 outline-none"
      >
        <Combobox.Popup
          aria-label={listLabelledBy ? undefined : (listLabel ?? locale.select.placeholder)}
          aria-labelledby={listLabelledBy}
          data-slot="select-popup"
          className={cn(
            "flex max-h-80 flex-col overflow-hidden rounded-pp-md border border-solid border-edge-normal bg-elevated shadow-pp-lg outline-none",
            "origin-(--transform-origin) transition-[opacity,transform] duration-160 ease-pp-standard",
            "data-starting-style:scale-98 data-starting-style:opacity-0",
            "data-ending-style:scale-98 data-ending-style:opacity-0",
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
              <SearchIcon />
              <Combobox.Input
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full min-w-0 bg-transparent text-pp-md text-main outline-none placeholder:text-assist"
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
            aria-label={listLabel}
            data-slot="select-list"
            className="flex-1 overflow-y-auto p-1 outline-none"
          >
            {loading && visibleOptionCount === 0 ? (
              <div
                data-slot="select-loading"
                className="flex items-center justify-center gap-2 px-3 py-6 text-pp-sm text-assist"
              >
                <SpinnerIcon />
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
                    className="py-1 first:pt-0"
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
