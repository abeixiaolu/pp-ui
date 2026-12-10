import { useMemo, useRef, type KeyboardEvent } from "react";
import { cn } from "../../lib/cn";
import type { DatePickerSlot } from "./theme";

export function formatIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export interface CalendarGridProps {
  /**
   * Current viewed year.
   * @zh 当前视图年份。
   */
  viewYear: number;
  /**
   * Current viewed 0-based month.
   * @zh 当前视图月份（从 0 开始）。
   */
  viewMonth: number;
  /**
   * Selected ISO date string (YYYY-MM-DD).
   * @zh 当前选中的 ISO 日期字符串。
   */
  selected: string;
  /**
   * Active BCP 47 locale code.
   * @zh 当前语言区域代码。
   */
  localeCode: string;
  /**
   * Callback fired when a day is selected.
   * @zh 选中某一天时的回调。
   */
  onSelectDay: (day: number) => void;
  /**
   * Slot class names from `datePickerVariants`.
   * @zh 样式插槽类名。
   */
  styles: {
    grid: () => string;
    day: () => string;
  };
  /**
   * Per-slot class name overrides.
   * @zh 各子插槽的自定义类名。
   */
  classNames?: Partial<Record<DatePickerSlot, string>>;
}

export function CalendarGrid({
  viewYear,
  viewMonth,
  selected,
  localeCode,
  onSelectDay,
  styles,
  classNames,
}: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);

  const weekdays = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(localeCode, { weekday: "narrow" });
    return Array.from({ length: 7 }, (_, i) => formatter.format(new Date(2026, 0, 4 + i)));
  }, [localeCode]);

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, day: number) => {
    let targetDay: number | null = null;
    if (e.key === "ArrowRight") targetDay = day + 1;
    else if (e.key === "ArrowLeft") targetDay = day - 1;
    else if (e.key === "ArrowDown") targetDay = day + 7;
    else if (e.key === "ArrowUp") targetDay = day - 7;
    else if (e.key === "Home") targetDay = 1;
    else if (e.key === "End") targetDay = daysInMonth;

    if (targetDay === null) return;
    e.preventDefault();
    const clamped = Math.max(1, Math.min(daysInMonth, targetDay));
    const btn = gridRef.current?.querySelector<HTMLButtonElement>(
      `button[data-day="${clamped}"]`
    );
    btn?.focus();
  };

  return (
    <div ref={gridRef} data-slot="date-picker-grid" className={cn(styles.grid(), classNames?.grid)}>
      {weekdays.map((wd, idx) => (
        <span key={`${wd}-${idx}`} className="py-1 text-pp-sm text-assist">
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
            data-slot="date-picker-day"
            data-day={day}
            data-selected={isSelected ? "" : undefined}
            aria-pressed={isSelected}
            onClick={() => onSelectDay(day)}
            onKeyDown={(e) => handleKeyDown(e, day)}
            className={cn(styles.day(), classNames?.day)}
          >
            {day}
          </button>
        );
      })}
    </div>
  );
}
