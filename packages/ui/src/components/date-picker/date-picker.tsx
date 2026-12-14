"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { IconSlot } from "../../config/icon-context";
import { useConfig, useLocale } from "../config-provider";
import { Button } from "../button";
import { Input } from "../input";
import { DatePopover } from "./date-popover";
import { DateCalendar } from "./calendar";
import type { DatePickerProps } from "./types";
import {
  buildDisabledPredicates,
  formatDate,
  isDisabledBy,
  isValidDate,
  parseDateInput,
  resolvePresetValue,
  startOfDaySafe,
  toISODateValue,
} from "./utils";

const inputSizeToClear: Record<"sm" | "md" | "lg", string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-5",
};

/**
 * 单日期选择器：Base UI Popover + Input + 内联 Calendar。
 */
export function DatePicker({
  name,
  id,
  disabled,
  readOnly,
  required,
  invalid,
  size,
  placeholder = "请选择日期",
  open,
  defaultOpen = false,
  onOpenChange,
  portalContainer,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  format = "yyyy-MM-dd",
  weekStartsOn = 1,
  defaultMonth,
  allowClear = true,
  allowInput = true,
  disabledDate,
  minDate,
  maxDate,
  renderCell,
  renderFooter,
  className,
  popupClassName,
  popoverProps,
  value,
  defaultValue = null,
  onChange,
  presets,
  showToday = false,
}: DatePickerProps) {
  const config = useConfig();
  const locale = useLocale();
  const resolvedSize = size ?? config.size;
  const resolvedDisabled = disabled ?? config.disabled;

  const isValueControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | null>(() =>
    defaultValue && isValidDate(defaultValue) ? defaultValue : null
  );
  const selectedValue = isValueControlled
    ? value && isValidDate(value)
      ? value
      : null
    : uncontrolledValue;

  const isOpenControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = isOpenControlled ? open : uncontrolledOpen;

  const [today] = React.useState<Date>(() => startOfDaySafe(new Date()));
  const [editingText, setEditingText] = React.useState<string | null>(null);
  const [viewMonth, setViewMonth] = React.useState<Date>(
    () => selectedValue ?? defaultMonth ?? today
  );

  const anchorRef = React.useRef<HTMLDivElement | null>(null);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (next) {
        setViewMonth(selectedValue ?? defaultMonth ?? today);
        setEditingText(null);
      } else {
        setEditingText(null);
      }
      if (!isOpenControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange, selectedValue, defaultMonth, today]
  );

  const commit = React.useCallback(
    (next: Date | null) => {
      if (!isValueControlled) setUncontrolledValue(next);
      onChange?.(next);
    },
    [isValueControlled, onChange]
  );

  const predicates = React.useMemo(
    () => buildDisabledPredicates({ disabledDate, minDate, maxDate }),
    [disabledDate, minDate, maxDate]
  );

  const todayDisabled = isDisabledBy(today, predicates);
  const displayValue = editingText ?? formatDate(selectedValue, format);
  const showClear = allowClear && !resolvedDisabled && !readOnly && selectedValue !== null;

  function commitTypedInput(closeOnSuccess: boolean): boolean {
    const parsed = parseDateInput(displayValue, format);
    if (parsed && !isDisabledBy(parsed, predicates)) {
      commit(parsed);
      setViewMonth(parsed);
      setEditingText(null);
      if (closeOnSuccess) setOpen(false);
      return true;
    }
    // 非法或命中禁用：回退到上一次有效值。
    setEditingText(null);
    return false;
  }

  function handleTriggerClick(event: React.MouseEvent<HTMLElement>) {
    if (resolvedDisabled) return;
    if ((event.target as HTMLElement).closest("[data-slot='date-picker-clear']")) return;
    if (!isOpen) setOpen(true);
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    const related = event.relatedTarget as HTMLElement | null;
    // 点击 / Tab 进入日历面板内部时不触发失焦回退，避免拾取日历瞬间闪烁。
    if (related?.closest("[data-slot='date-picker-content']")) return;
    commitTypedInput(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitTypedInput(true);
      return;
    }
    if (event.key === "ArrowDown" && !isOpen && !resolvedDisabled) {
      event.preventDefault();
      setOpen(true);
    }
    if (event.key === "Escape" && isOpen) {
      setOpen(false);
    }
  }

  function handleSelectDate(date: Date | undefined) {
    if (!date) return;
    const next = startOfDaySafe(date);
    if (isDisabledBy(next, predicates)) return;
    commit(next);
    setEditingText(null);
    setViewMonth(next);
    setOpen(false);
  }

  function handleClear(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();
    commit(null);
    setEditingText(null);
    setOpen(false);
    anchorRef.current?.querySelector("input")?.focus();
  }

  function applyValue(next: Date | null) {
    if (!next || !isValidDate(next) || isDisabledBy(next, predicates)) return;
    const day = startOfDaySafe(next);
    commit(day);
    setEditingText(null);
    setViewMonth(day);
    setOpen(false);
  }

  const hasPresets = Boolean(presets && presets.length > 0);
  const hasFooter = showToday || hasPresets || Boolean(renderFooter);

  return (
    <div className={cn("w-full", className)}>
      <div ref={anchorRef} className="relative w-full" data-slot="date-picker-trigger">
        <Input
          id={id}
          size={resolvedSize}
          value={displayValue}
          placeholder={placeholder}
          disabled={resolvedDisabled}
          readOnly={readOnly || !allowInput}
          required={required}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={handleTriggerClick}
          onChange={(event) => setEditingText(event.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={cn(showClear && (resolvedSize === "sm" ? "pr-6" : "pr-8"))}
        />
        {showClear ? (
          <button
            type="button"
            data-slot="date-picker-clear"
            aria-label={locale.common.clear}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
            className={cn(
              "absolute top-1/2 right-1.5 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-tertiary transition-colors outline-none hover:text-default focus-visible:ring-2 focus-visible:ring-primary/50",
              inputSizeToClear[resolvedSize]
            )}
          >
            <IconSlot name="close" size={resolvedSize === "sm" ? 12 : 14} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {name ? (
        <input
          type="hidden"
          name={name}
          value={selectedValue ? toISODateValue(selectedValue) : ""}
        />
      ) : null}

      <DatePopover
        open={isOpen}
        onOpenChange={setOpen}
        anchor={anchorRef}
        portalContainer={portalContainer}
        align={align}
        side={side}
        sideOffset={sideOffset}
        className={popupClassName}
        popupProps={popoverProps}
      >
        <div className="flex flex-col" data-slot="date-picker-panel">
          <DateCalendar
            mode="single"
            selectedDate={selectedValue}
            onSelectDate={handleSelectDate}
            month={viewMonth}
            onMonthChange={setViewMonth}
            weekStartsOn={weekStartsOn}
            disabled={predicates}
            renderCell={renderCell}
          />
          {hasFooter ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle px-3 py-2">
              <div className="flex flex-wrap items-center gap-1">
                {showToday ? (
                  <Button
                    variant="link"
                    size="sm"
                    disabled={todayDisabled}
                    onClick={() => applyValue(today)}
                  >
                    {locale.datePicker.today}
                  </Button>
                ) : null}
                {hasPresets
                  ? presets?.map((preset, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        size="sm"
                        onClick={() => applyValue(resolvePresetValue(preset))}
                      >
                        {preset.label}
                      </Button>
                    ))
                  : null}
              </div>
              {renderFooter ? <div className="flex items-center">{renderFooter()}</div> : null}
            </div>
          ) : null}
        </div>
      </DatePopover>
    </div>
  );
}
