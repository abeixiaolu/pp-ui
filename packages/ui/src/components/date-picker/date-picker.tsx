import { Popover as BasePopover } from "@base-ui/react/popover";
import { forwardRef, useState } from "react";
import { cn } from "../../lib/cn";
import { popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { datePickerVariants, type DatePickerSlot } from "./theme";

export interface DatePickerProps {
  /** Controlled selected date (YYYY-MM-DD). */
  value?: string;
  /** Default selected date (YYYY-MM-DD). */
  defaultValue?: string;
  /** Callback fired when a date is selected. */
  onValueChange?: (value: string) => void;
  /** Placeholder text when no date is selected. */
  placeholder?: string;
  /** Whether the picker is disabled. */
  disabled?: boolean;
  /** Accessible label for the trigger button. */
  "aria-label"?: string;
  /** Additional class name for the trigger button. */
  className?: string;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<DatePickerSlot, string>>;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function formatIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  {
    value: controlledValue,
    defaultValue = "",
    onValueChange,
    placeholder = "Select date",
    disabled,
    "aria-label": ariaLabel,
    className,
    classNames,
  },
  ref
) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const selected = controlledValue ?? uncontrolledValue;

  const initial = selected ? new Date(`${selected}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const styles = datePickerVariants();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handleSelect = (day: number) => {
    const next = formatIsoDate(viewYear, viewMonth, day);
    if (controlledValue === undefined) {
      setUncontrolledValue(next);
    }
    onValueChange?.(next);
    setOpen(false);
  };

  const shiftMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        ref={ref}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(styles.trigger(), classNames?.trigger, className)}
      >
        <span className={selected ? "text-pp-text-main" : "text-pp-text-assist"}>
          {selected || placeholder}
        </span>
        <span aria-hidden="true" className="text-pp-text-assist text-pp-sm">
          ▾
        </span>
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner side="bottom" sideOffset={6} className={popupPositionerClass}>
          <BasePopover.Popup
            data-slot="date-picker-popup"
            data-pp-popup-seal=""
            className={cn(popupMotionClass, styles.popup(), classNames?.popup)}
          >
            <div className={cn(styles.header(), classNames?.header)}>
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
                className={cn(styles.navButton(), classNames?.navButton)}
              >
                ‹
              </button>
              <span>
                {viewYear}-{String(viewMonth + 1).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
                className={cn(styles.navButton(), classNames?.navButton)}
              >
                ›
              </button>
            </div>
            <div className={cn(styles.grid(), classNames?.grid)}>
              {WEEKDAYS.map((wd) => (
                <span key={wd} className="text-pp-sm text-pp-text-assist py-1">
                  {wd}
                </span>
              ))}
              {Array.from({ length: firstDayOfWeek }, (_, i) => (
                <span key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const iso = formatIsoDate(viewYear, viewMonth, day);
                const isSelected = iso === selected;
                return (
                  <button
                    key={iso}
                    type="button"
                    data-selected={isSelected ? "" : undefined}
                    aria-pressed={isSelected}
                    onClick={() => handleSelect(day)}
                    className={cn(styles.day(), classNames?.day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
});
