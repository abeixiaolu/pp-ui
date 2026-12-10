import { Popover as BasePopover } from "@base-ui/react/popover";
import { forwardRef, useMemo, useRef, useState } from "react";
import { useDensity, useLocale, useShape } from "../../config/config-provider";
import { Elevated } from "../../config/surface";
import { cn } from "../../lib/cn";
import { PopupShield, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { getPopupShapeRoles } from "../../lib/shape";
import { CalendarGrid, formatIsoDate } from "./calendar-grid";
import { datePickerVariants, type DatePickerSlot } from "./theme";

export type DatePickerVariant = "outline" | "filled" | "borderless";
export type DatePickerSize = "sm" | "md" | "lg";

export interface DatePickerProps {
  /**
   * Controlled selected date in ISO format (`YYYY-MM-DD`).
   * @zh 受控选中的日期（`YYYY-MM-DD`）。
   */
  value?: string;
  /**
   * Default selected date when uncontrolled (`YYYY-MM-DD`).
   * @zh 非受控模式下的默认日期（`YYYY-MM-DD`）。
   * @default ""
   */
  defaultValue?: string;
  /**
   * Callback fired when the selected date changes.
   * @zh 日期变更时的回调函数。
   */
  onValueChange?: (value: string) => void;
  /**
   * Controlled open state of the calendar popup.
   * @zh 受控的日历浮层展开状态。
   */
  open?: boolean;
  /**
   * Default open state of the calendar popup when uncontrolled.
   * @zh 非受控模式下日历浮层的默认展开状态。
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when the calendar popup open state changes.
   * @zh 日历浮层展开状态变更时的回调。
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Visual variant of the trigger, aligned with `Input`.
   * @zh 触发器视觉变体，与 `Input` 对齐。
   * @default "outline"
   */
  variant?: DatePickerVariant;
  /**
   * Size of the trigger. Falls back to `useDensity()` when omitted.
   * @zh 触发器尺寸；未传入时默认读取 `useDensity()`。
   */
  size?: DatePickerSize;
  /**
   * Placeholder text when no date is selected.
   * @zh 未选择日期时的占位文本。
   */
  placeholder?: string;
  /**
   * Whether the date picker is disabled.
   * @zh 是否禁用日期选择器。
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible label for the trigger button.
   * @zh 触发按钮的无障碍标签。
   */
  "aria-label"?: string;
  /**
   * Additional class name for the trigger button.
   * @zh 触发按钮的自定义类名。
   */
  className?: string;
  /**
   * Per-slot class name overrides.
   * @zh 各子插槽的自定义类名。
   */
  classNames?: Partial<Record<DatePickerSlot, string>>;
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  {
    value: controlledValue,
    defaultValue = "",
    onValueChange,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    variant = "outline",
    size,
    placeholder,
    disabled = false,
    "aria-label": ariaLabel,
    className,
    classNames,
  },
  ref
) {
  const density = useDensity();
  const locale = useLocale();
  const shape = useShape();
  const resolvedSize: DatePickerSize = size ?? (density === "compact" ? "sm" : "md");
  const popupShape = getPopupShapeRoles(shape);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);

  const selected = controlledValue ?? uncontrolledValue;
  const resolvedOpen = controlledOpen ?? uncontrolledOpen;

  const initial = selected ? new Date(`${selected}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const styles = datePickerVariants({ variant, size: resolvedSize });

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(locale.code, { year: "numeric", month: "long" }).format(
      new Date(viewYear, viewMonth, 1)
    );
  }, [locale.code, viewYear, viewMonth]);

  const setOpenState = (nextOpen: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const handleSelect = (day: number) => {
    const next = formatIsoDate(viewYear, viewMonth, day);
    if (controlledValue === undefined) {
      setUncontrolledValue(next);
    }
    onValueChange?.(next);
    setOpenState(false);
  };

  const handleClear = () => {
    if (controlledValue === undefined) {
      setUncontrolledValue("");
    }
    onValueChange?.("");
    setOpenState(false);
  };

  const shiftMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  const setRefs = (node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  return (
    <BasePopover.Root open={resolvedOpen} onOpenChange={setOpenState}>
      <BasePopover.Trigger
        ref={setRefs}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        data-slot="date-picker-trigger"
        data-variant={variant}
        data-size={resolvedSize}
        data-disabled={disabled ? "" : undefined}
        className={cn(styles.trigger(), classNames?.trigger, className)}
      >
        <span className={cn("tabular-nums", selected ? "text-main" : "text-assist")}>
          {selected || placeholder || locale.select.placeholder}
        </span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 text-assist">
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </BasePopover.Trigger>
      <PopupShield open={resolvedOpen} anchor={triggerRef} />
      <BasePopover.Portal>
        <BasePopover.Positioner side="bottom" sideOffset={6} className={popupPositionerClass}>
          <BasePopover.Popup
            data-slot="date-picker-popup"
            data-pp-popup-seal=""
            className={cn(popupMotionClass, "outline-none")}
          >
            <Elevated
              shadowLevel="lg"
              className={cn(popupShape.containerClass, styles.popup(), classNames?.popup)}
            >
              <div
                data-slot="date-picker-header"
                className={cn(styles.header(), classNames?.header)}
              >
                <button
                  type="button"
                  aria-label={locale.datePicker.previousMonth}
                  onClick={() => shiftMonth(-1)}
                  className={cn(styles.navButton(), classNames?.navButton)}
                >
                  ‹
                </button>
                <span>{monthLabel}</span>
                <button
                  type="button"
                  aria-label={locale.datePicker.nextMonth}
                  onClick={() => shiftMonth(1)}
                  className={cn(styles.navButton(), classNames?.navButton)}
                >
                  ›
                </button>
              </div>
              <CalendarGrid
                viewYear={viewYear}
                viewMonth={viewMonth}
                selected={selected}
                localeCode={locale.code}
                onSelectDay={handleSelect}
                styles={styles}
                classNames={classNames}
              />
              {selected ? (
                <div
                  data-slot="date-picker-footer"
                  className={cn(styles.footer(), classNames?.footer)}
                >
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-pp-xs px-2 py-1 text-pp-sm text-normal transition-colors hover:bg-fill-hover hover:text-main"
                  >
                    {locale.common.clear}
                  </button>
                </div>
              ) : null}
            </Elevated>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
});

DatePicker.displayName = "DatePicker";
