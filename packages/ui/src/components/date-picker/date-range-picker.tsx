"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { IconSlot } from "../../config/icon-context";
import { useConfig, useLocale } from "../config-provider";
import { Button } from "../button";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../input-group";
import { DatePopover } from "./date-popover";
import { DateCalendar } from "./calendar";
import type { DateRange, DateRangePickerProps } from "./types";
import {
  buildDisabledPredicates,
  buildSpanPredicate,
  formatDate,
  isDayAfter,
  isDisabledBy,
  isRangeValid,
  isSameDaySafe,
  mergePredicates,
  normalizeRange,
  parseDateInput,
  rangeSpanDays,
  resolvePresetValue,
  startOfDaySafe,
  toISODateValue,
  type DatePredicate,
} from "./utils";

type Draft = { from: Date | null; to: Date | null };
type Editing = { field: "from" | "to"; text: string } | null;

const EMPTY_DRAFT: Draft = { from: null, to: null };

function toDraft(range: DateRange | null | undefined): Draft {
  const normalized = normalizeRange(range);
  return normalized
    ? { from: normalized.from ?? null, to: normalized.to ?? null }
    : { from: null, to: null };
}

/**
 * 日期范围选择器：双输入框 + 双月面板 + 草稿态 + 快捷预设。
 */
export function DateRangePicker({
  name,
  id,
  disabled,
  readOnly,
  required,
  invalid,
  size,
  placeholder = ["开始日期", "结束日期"],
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
  numberOfMonths = 2,
  presets,
  maxSpanDays,
  allowSameDay = true,
  needConfirm = false,
}: DateRangePickerProps) {
  const config = useConfig();
  const locale = useLocale();
  const resolvedSize = size ?? config.size;
  const resolvedDisabled = disabled ?? config.disabled;

  const isValueControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<DateRange | null>(() =>
    normalizeRange(defaultValue)
  );
  // 受控值每次渲染都重新归一化会产生新的 Date 引用，必须 memo，避免无谓重渲染。
  const committed = React.useMemo(
    () => (isValueControlled ? normalizeRange(value) : uncontrolledValue),
    [isValueControlled, value, uncontrolledValue]
  );
  const committedFrom = committed?.from ?? null;
  const committedTo = committed?.to ?? null;

  const isOpenControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = isOpenControlled ? open : uncontrolledOpen;

  const [today] = React.useState<Date>(() => startOfDaySafe(new Date()));
  const [draft, setDraft] = React.useState<Draft>(() => toDraft(committed));
  const [editing, setEditing] = React.useState<Editing>(null);
  const [viewMonth, setViewMonth] = React.useState<Date>(
    () => committedFrom ?? defaultMonth ?? today
  );

  const anchorRef = React.useRef<HTMLDivElement | null>(null);

  const setOpen = React.useCallback(
    (next: boolean) => {
      // 打开时加载已提交值作为草稿；关闭时丢弃草稿并回滚。
      setDraft({ from: committedFrom, to: committedTo });
      setEditing(null);
      if (next) setViewMonth(committedFrom ?? defaultMonth ?? today);
      if (!isOpenControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange, committedFrom, committedTo, defaultMonth, today]
  );

  const commit = React.useCallback(
    (next: DateRange | null) => {
      if (!isValueControlled) setUncontrolledValue(next);
      onChange?.(next);
    },
    [isValueControlled, onChange]
  );

  const basePredicates = React.useMemo(
    () => buildDisabledPredicates({ disabledDate, minDate, maxDate }),
    [disabledDate, minDate, maxDate]
  );

  // 选定开始日期后，动态禁用超出 [from - maxSpanDays, from + maxSpanDays] 的日期。
  const spanPredicates = React.useMemo<DatePredicate[]>(() => {
    if (draft.from && !draft.to && typeof maxSpanDays === "number") {
      return [buildSpanPredicate(draft.from, maxSpanDays)];
    }
    return [];
  }, [draft.from, draft.to, maxSpanDays]);

  const disabledPredicates = React.useMemo(
    () => mergePredicates(basePredicates, spanPredicates),
    [basePredicates, spanPredicates]
  );

  const effectiveFrom = isOpen ? draft.from : committedFrom;
  const effectiveTo = isOpen ? draft.to : committedTo;
  const fromText = editing?.field === "from" ? editing.text : formatDate(effectiveFrom, format);
  const toText = editing?.field === "to" ? editing.text : formatDate(effectiveTo, format);

  const showClear =
    allowClear && !resolvedDisabled && !readOnly && Boolean(committedFrom || committedTo);

  /** 若草稿已补齐且合法，则在 needConfirm=false 时提交并关闭。 */
  function commitIfComplete(next: Draft): boolean {
    if (needConfirm) return false;
    if (!next.from || !next.to) return false;
    if (!isRangeValid(next, { allowSameDay, maxSpanDays })) return false;
    const normalized = normalizeRange(next);
    if (!normalized) return false;
    commit(normalized);
    setOpen(false);
    return true;
  }

  function handleSelectRange(next: { from?: Date; to?: Date } | undefined) {
    if (!next || (!next.from && !next.to)) {
      setDraft(EMPTY_DRAFT);
      return;
    }
    const awaitingEnd = Boolean(draft.from && !draft.to);
    const candidates = [next.from, next.to].filter((date): date is Date => Boolean(date));
    const clicked = awaitingEnd
      ? (candidates.find((date) => !isSameDaySafe(date, draft.from)) ?? draft.from)
      : (next.from ?? next.to);
    if (!clicked) {
      setDraft(EMPTY_DRAFT);
      return;
    }
    const clickedDay = startOfDaySafe(clicked);

    // 第一次点击（或已选齐后重新选择）只落起点，等待第二次点击补齐终点。
    if (!awaitingEnd) {
      setDraft({ from: clickedDay, to: null });
      setViewMonth(clickedDay);
      setEditing(null);
      return;
    }

    let from = draft.from as Date;
    let to = clickedDay;
    if (isDayAfter(from, to)) {
      const swapped = from;
      from = to;
      to = swapped;
    }

    if (!allowSameDay && isSameDaySafe(from, to)) {
      setDraft({ from, to: null });
      return;
    }
    if (typeof maxSpanDays === "number" && rangeSpanDays(from, to) > maxSpanDays) {
      setDraft({ from, to: null });
      return;
    }

    const nextDraft: Draft = { from, to };
    setDraft(nextDraft);
    setEditing(null);
    if (!needConfirm) {
      const normalized = normalizeRange(nextDraft);
      if (normalized) {
        commit(normalized);
        setOpen(false);
      }
    }
  }

  function handleTriggerClick(event: React.MouseEvent<HTMLElement>) {
    if (resolvedDisabled) return;
    if ((event.target as HTMLElement).closest("[data-slot='date-picker-clear']")) return;
    if (!isOpen) setOpen(true);
  }

  function handleClear(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();
    commit(null);
    setDraft(EMPTY_DRAFT);
    setEditing(null);
    setOpen(false);
    anchorRef.current?.querySelector("input")?.focus();
  }

  function applyFromText() {
    const parsed = parseDateInput(fromText, format);
    if (!parsed || isDisabledBy(parsed, basePredicates)) {
      setEditing(null);
      return;
    }
    let next: Draft = { from: parsed, to: draft.to };
    if (next.to && isDayAfter(parsed, next.to)) next = { from: next.to, to: parsed };
    setDraft(next);
    setViewMonth(parsed);
    setEditing(null);
    commitIfComplete(next);
  }

  function applyToText() {
    const parsed = parseDateInput(toText, format);
    if (!parsed || isDisabledBy(parsed, basePredicates)) {
      setEditing(null);
      return;
    }
    let next: Draft = { from: draft.from, to: parsed };
    if (next.from && isDayAfter(parsed, next.from)) next = { from: parsed, to: next.from };
    if (
      next.from &&
      next.to &&
      typeof maxSpanDays === "number" &&
      rangeSpanDays(next.from, next.to) > maxSpanDays
    ) {
      setEditing(null);
      return;
    }
    if (next.from && next.to && !allowSameDay && isSameDaySafe(next.from, next.to)) {
      setEditing(null);
      return;
    }
    setDraft(next);
    setEditing(null);
    commitIfComplete(next);
  }

  function handleFromKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      applyFromText();
    }
  }

  function handleToKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      applyToText();
    }
  }

  function handleFromBlur(event: React.FocusEvent<HTMLInputElement>) {
    const related = event.relatedTarget as HTMLElement | null;
    if (related?.closest("[data-slot='date-picker-content']")) return;
    applyFromText();
  }

  function handleToBlur(event: React.FocusEvent<HTMLInputElement>) {
    const related = event.relatedTarget as HTMLElement | null;
    if (related?.closest("[data-slot='date-picker-content']")) return;
    applyToText();
  }

  function handlePresetClick(presetRange: DateRange) {
    const next = toDraft(presetRange);
    if (!next.from || !next.to) return;
    if (!isRangeValid(next, { allowSameDay, maxSpanDays })) return;
    setDraft(next);
    setEditing(null);
    if (next.from) setViewMonth(next.from);
    if (!needConfirm) {
      const normalized = normalizeRange(next);
      if (normalized) {
        commit(normalized);
        setOpen(false);
      }
    }
  }

  function tryCommitDraft(): boolean {
    if (!draft.from || !draft.to) return false;
    if (!isRangeValid(draft, { allowSameDay, maxSpanDays })) return false;
    const normalized = normalizeRange(draft);
    if (!normalized) return false;
    commit(normalized);
    return true;
  }

  function handleConfirm() {
    if (tryCommitDraft()) setOpen(false);
  }

  function handleCancel() {
    setOpen(false);
  }

  const hasPresets = Boolean(presets && presets.length > 0);
  const hasFooter = hasPresets || needConfirm || Boolean(renderFooter);
  const canConfirm = isRangeValid(draft, { allowSameDay, maxSpanDays });

  return (
    <div className={cn("w-full", className)}>
      <div ref={anchorRef} className="relative w-full" data-slot="date-range-picker-trigger">
        <InputGroup variant="outlined" className="w-full">
          <InputGroupInput
            id={id}
            size={resolvedSize}
            value={fromText}
            placeholder={placeholder[0]}
            disabled={resolvedDisabled}
            readOnly={readOnly || !allowInput}
            required={required}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={handleTriggerClick}
            onChange={(event) => setEditing({ field: "from", text: event.target.value })}
            onBlur={handleFromBlur}
            onKeyDown={handleFromKeyDown}
          />
          <InputGroupText aria-hidden="true">
            <IconSlot name="minus" size={12} />
          </InputGroupText>
          <InputGroupInput
            size={resolvedSize}
            value={toText}
            placeholder={placeholder[1]}
            disabled={resolvedDisabled}
            readOnly={readOnly || !allowInput}
            required={required}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={handleTriggerClick}
            onChange={(event) => setEditing({ field: "to", text: event.target.value })}
            onBlur={handleToBlur}
            onKeyDown={handleToKeyDown}
          />
          {showClear ? (
            <InputGroupAddon align="inline-end">
              <button
                type="button"
                data-slot="date-picker-clear"
                aria-label={locale.common.clear}
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleClear}
                className="flex cursor-pointer items-center justify-center rounded-sm text-tertiary transition-colors outline-none hover:text-default focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <IconSlot name="close" size={14} aria-hidden="true" />
              </button>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </div>

      {name ? (
        <>
          <input
            type="hidden"
            name={name}
            value={committedFrom ? toISODateValue(committedFrom) : ""}
          />
          <input
            type="hidden"
            name={`${name}End`}
            value={committedTo ? toISODateValue(committedTo) : ""}
          />
        </>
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
        <div className="flex flex-col" data-slot="date-range-picker-panel">
          <DateCalendar
            mode="range"
            selectedRange={draft}
            onSelectRange={handleSelectRange}
            numberOfMonths={numberOfMonths}
            month={viewMonth}
            onMonthChange={setViewMonth}
            weekStartsOn={weekStartsOn}
            disabled={disabledPredicates}
            renderCell={renderCell}
          />
          {hasFooter ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle px-3 py-2">
              <div className="flex flex-wrap items-center gap-1">
                {hasPresets
                  ? presets?.map((preset, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePresetClick(resolvePresetValue(preset))}
                      >
                        {preset.label}
                      </Button>
                    ))
                  : null}
              </div>
              <div className="flex items-center gap-2">
                {renderFooter ? renderFooter() : null}
                {needConfirm ? (
                  <>
                    <Button variant="outline" size="sm" onClick={handleCancel}>
                      {locale.common.cancel}
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      disabled={!canConfirm}
                      onClick={handleConfirm}
                    >
                      {locale.common.confirm}
                    </Button>
                  </>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </DatePopover>
    </div>
  );
}
