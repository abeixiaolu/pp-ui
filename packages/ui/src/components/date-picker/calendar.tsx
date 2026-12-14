"use client";

import * as React from "react";
import { DayPicker, getDefaultClassNames, type DayButton } from "react-day-picker";

import { cn } from "../../lib/cn";
import { mergeRefs } from "../../lib/merge-refs";
import { AnimatePresence, motion, useReducedMotion } from "../../lib/motion";
import { spring } from "../../lib/springs";
import { IconSlot } from "../../config/icon-context";
import { useFluidHover, type ItemRect } from "../../primitives/useFluidHover";
import {
  FluidHoverListProvider,
  useFluidHoverListItem,
} from "../../primitives/use-fluid-hover-list-context";
import { FluidHoverHighlight } from "../../primitives/fluid-hover-highlight";
import { useLocale } from "../config-provider";
import { buttonVariants } from "../button";
import { formatDate } from "./utils";

const WEEKDAY_LABELS_ZH = ["日", "一", "二", "三", "四", "五", "六"];
const WEEKDAY_LABELS_EN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_LABELS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type DayState = { selected: boolean; disabled: boolean; today: boolean };

/** 通过 Context 把 `renderCell` 注入自定义 DayButton，避免每次渲染重建组件类型。 */
const RenderCellContext = React.createContext<
  ((date: Date, state: DayState) => React.ReactNode) | undefined
>(undefined);

/** 范围预览锚点：由 DateCalendar 提供当前草稿区间（yyyy-MM-dd）。 */
const CalendarRangeContext = React.createContext<{ fromKey: string | null; toKey: string | null }>({
  fromKey: null,
  toKey: null,
});

type CalendarPreviewSnapshot = {
  active: boolean;
  anchorKey: string | null;
  minKey: string | null;
  maxKey: string | null;
};

type CalendarPreviewStore = {
  subscribe: (listener: () => void) => () => void;
  get: () => CalendarPreviewSnapshot;
};

/**
 * 预览端点订阅表：每个日期按钮只订阅「自己是否是端点 / 锚点」，
 * 预览变化时仅端点格子重新渲染，中间格子不参与。
 */
const CalendarPreviewContext = React.createContext<CalendarPreviewStore | null>(null);

const noopSubscribe = () => () => {};

export interface DateCalendarProps {
  mode: "single" | "range";
  /** 单选模式下的选中日期。 */
  selectedDate?: Date | null;
  /** 范围模式下的选中区间（from/to 允许为 null 表示未选）。 */
  selectedRange?: { from?: Date | null; to?: Date | null } | null;
  onSelectDate?: (date: Date | undefined) => void;
  onSelectRange?: (range: { from?: Date; to?: Date } | undefined) => void;
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  numberOfMonths?: 1 | 2;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  showOutsideDays?: boolean;
  /** 逐日禁用谓词。 */
  disabled?: ((date: Date) => boolean)[];
  /** 额外修饰符（保留透传能力）。 */
  modifiers?: Record<string, ((date: Date) => boolean) | undefined>;
  startMonth?: Date;
  endMonth?: Date;
  footer?: React.ReactNode;
  className?: string;
  renderCell?: (date: Date, state: DayState) => React.ReactNode;
  onDayMouseEnter?: (date: Date, modifiers: Record<string, boolean>, e: React.MouseEvent) => void;
  onDayMouseLeave?: (date: Date, modifiers: Record<string, boolean>, e: React.MouseEvent) => void;
}

function CalendarChevron({
  className,
  orientation,
  ...chevronProps
}: React.ComponentProps<"svg"> & { orientation?: "left" | "right" | "up" | "down" }) {
  const iconName =
    orientation === "left"
      ? "chevron-left"
      : orientation === "right"
        ? "chevron-right"
        : "chevron-down";
  return <IconSlot {...chevronProps} name={iconName} className={cn("size-4", className)} />;
}

function isDisabledDayElement(element: HTMLElement) {
  return (
    element.hasAttribute("disabled") ||
    element.getAttribute("aria-disabled") === "true" ||
    element.getAttribute("data-disabled") === "true"
  );
}

type BandSegment = { key: string; left: number; top: number; height: number; width: number };

const EMPTY_SEGMENTS: BandSegment[] = [];

/**
 * 范围预览连接色带：独立覆盖层，画在日期按钮后面。
 * 只画「中间格」（严格位于两端点之间），每行周一段，用 transform 平移 + scaleX 伸缩，
 * 动画用 spring.fast。端点本身由选中态 bg-primary 与 FluidHoverHighlight 表达。
 */
function RangeHoverLayer({
  rootEl,
  itemRects,
  isMeasured,
  minKey,
  maxKey,
}: {
  rootEl: HTMLDivElement | null;
  itemRects: ItemRect[];
  isMeasured: boolean;
  minKey: string | null;
  maxKey: string | null;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const transition = reduceMotion ? { duration: 0 } : spring.fast;

  const segments = React.useMemo<BandSegment[]>(() => {
    const root = rootEl;
    if (!root || !isMeasured || !minKey || !maxKey) return EMPTY_SEGMENTS;

    const nodes = root.querySelectorAll<HTMLElement>("button[data-date][data-fluid-hover-index]");
    const groups = new Map<string, BandSegment & { right: number }>();

    nodes.forEach((node) => {
      const dateKey = node.getAttribute("data-date");
      const rawIndex = node.getAttribute("data-fluid-hover-index");
      if (!dateKey || rawIndex === null) return;
      const rect = itemRects[Number(rawIndex)];
      if (!rect) return;
      // 只保留严格位于两端点之间的中间格；端点由单元格样式负责。
      if (dateKey <= minKey || dateKey >= maxKey) return;

      const monthId = node.getAttribute("data-month-id") ?? "";
      const groupKey = `${monthId}|${Math.round(rect.top)}`;
      const group = groups.get(groupKey);
      if (group) {
        group.left = Math.min(group.left, rect.left);
        group.right = Math.max(group.right, rect.left + rect.width);
      } else {
        groups.set(groupKey, {
          key: groupKey,
          left: rect.left,
          right: rect.left + rect.width,
          top: rect.top,
          height: rect.height,
          width: 0,
        });
      }
    });

    return Array.from(groups.values()).map((group) => ({
      key: group.key,
      left: group.left,
      top: group.top,
      height: group.height,
      width: group.right - group.left,
    }));
  }, [rootEl, itemRects, isMeasured, minKey, maxKey]);

  return (
    <div data-slot="range-hover-preview" className="pointer-events-none absolute inset-0 z-0">
      <AnimatePresence initial={false}>
        {segments.map((segment) => (
          <motion.div
            key={segment.key}
            className="absolute top-0 left-0 bg-fill-tertiary"
            style={{
              height: segment.height,
              width: reduceMotion ? segment.width : 1,
              transformOrigin: "0% 50%",
            }}
            initial={
              reduceMotion
                ? { opacity: 0, x: segment.left, y: segment.top }
                : { opacity: 0, x: segment.left, y: segment.top, scaleX: segment.width }
            }
            animate={
              reduceMotion
                ? { opacity: 1, x: segment.left, y: segment.top }
                : { opacity: 1, x: segment.left, y: segment.top, scaleX: segment.width }
            }
            exit={{ opacity: 0 }}
            transition={transition}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * 日历根节点：整个面板作为 2D 网格接入 fluid hover。
 * 范围预览直接复用 fluid hover 的 activeIndex（对应按钮上的 data-fluid-hover-index），
 * 不另外跟踪指针；预览期间继续走 hover.handlers 的 enter/move/leave。
 */
function CalendarRoot({
  className,
  children,
  rootRef,
  ...props
}: React.ComponentProps<"div"> & { rootRef?: React.Ref<HTMLDivElement> }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [rootEl, setRootEl] = React.useState<HTMLDivElement | null>(null);
  const range = React.useContext(CalendarRangeContext);
  const anchorKey = range.fromKey;
  const toKey = range.toKey;
  const previewActive = Boolean(anchorKey && !toKey);

  const hover = useFluidHover(containerRef, {
    axis: "xy",
    isItemDisabled: isDisabledDayElement,
    gapClick: false,
    // 预览时使用 nearest：指针落在格子间隙 / 周间空隙也落到最近的日期。
    nearest: previewActive,
  });

  // activeIndex → 对应日期按钮的 data-date；指针离开面板时 activeIndex 为 null，预览清空。
  const hoverKey = React.useMemo(() => {
    if (!previewActive || hover.activeIndex === null || !rootEl) return null;
    const element = rootEl.querySelector<HTMLElement>(
      `button[data-fluid-hover-index="${hover.activeIndex}"]`
    );
    return element?.getAttribute("data-date") ?? null;
  }, [previewActive, hover.activeIndex, rootEl]);

  const minKey = hoverKey && anchorKey ? (hoverKey < anchorKey ? hoverKey : anchorKey) : null;
  const maxKey = hoverKey && anchorKey ? (hoverKey < anchorKey ? anchorKey : hoverKey) : null;

  const snapshot = React.useMemo<CalendarPreviewSnapshot>(
    () => ({ active: previewActive, anchorKey, minKey, maxKey }),
    [previewActive, anchorKey, minKey, maxKey]
  );
  const snapshotRef = React.useRef(snapshot);
  const listenersRef = React.useRef(new Set<() => void>());
  const store = React.useMemo<CalendarPreviewStore>(
    () => ({
      subscribe: (listener) => {
        listenersRef.current.add(listener);
        return () => {
          listenersRef.current.delete(listener);
        };
      },
      get: () => snapshotRef.current,
    }),
    []
  );

  // 发布端点变化：只在快照真正变化时通知订阅的端点格子。
  React.useLayoutEffect(() => {
    const prev = snapshotRef.current;
    if (
      prev.active !== snapshot.active ||
      prev.anchorKey !== snapshot.anchorKey ||
      prev.minKey !== snapshot.minKey ||
      prev.maxKey !== snapshot.maxKey
    ) {
      snapshotRef.current = snapshot;
      listenersRef.current.forEach((listener) => listener());
    }
  }, [snapshot]);

  // 跟随鼠标的那一端：FluidHoverHighlight 滑动；圆角只在外侧。
  const endpointRounding =
    !anchorKey || !hoverKey || hoverKey === anchorKey
      ? "rounded-(--cell-radius)"
      : hoverKey < anchorKey
        ? "rounded-l-(--cell-radius) rounded-r-none"
        : "rounded-r-(--cell-radius) rounded-l-none";
  const highlightClassName = previewActive
    ? cn("z-0 bg-primary", endpointRounding)
    : "z-0 rounded-(--cell-radius) bg-fill-tertiary";

  return (
    <CalendarPreviewContext.Provider value={store}>
      <div
        ref={mergeRefs(rootRef, containerRef, setRootEl)}
        className={cn("relative", className)}
        {...props}
        onMouseEnter={hover.handlers.onMouseEnter}
        onMouseMove={hover.handlers.onMouseMove}
        onMouseLeave={hover.handlers.onMouseLeave}
      >
        {previewActive ? (
          <RangeHoverLayer
            rootEl={rootEl}
            itemRects={hover.itemRects}
            isMeasured={hover.isMeasured}
            minKey={minKey}
            maxKey={maxKey}
          />
        ) : null}
        <FluidHoverHighlight hover={hover} className={highlightClassName} />
        <FluidHoverListProvider registerItem={hover.registerItem}>
          {children}
        </FluidHoverListProvider>
      </div>
    </CalendarPreviewContext.Provider>
  );
}

function rangeClassNames(modifiers: Record<string, boolean>): string {
  const rangeStart = modifiers.range_start;
  const rangeEnd = modifiers.range_end;
  const rangeMiddle = modifiers.range_middle;

  if (rangeStart && rangeEnd) {
    return "rounded-(--cell-radius) bg-primary text-on-primary hover:bg-primary-hover";
  }
  if (rangeStart) {
    return "rounded-l-(--cell-radius) rounded-r-none bg-primary text-on-primary hover:bg-primary-hover";
  }
  if (rangeEnd) {
    return "rounded-r-(--cell-radius) rounded-l-none bg-primary text-on-primary hover:bg-primary-hover";
  }
  if (rangeMiddle) {
    return "rounded-none bg-fill-tertiary text-default hover:bg-fill-tertiary";
  }
  if (modifiers.selected) {
    return "rounded-(--cell-radius) bg-primary text-on-primary hover:bg-primary-hover";
  }
  return "";
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  children,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const renderCell = React.useContext(RenderCellContext);
  const previewStore = React.useContext(CalendarPreviewContext);
  const ref = React.useRef<HTMLButtonElement>(null);
  const hoverIndex = useFluidHoverListItem(ref);
  const dateKey = formatDate(day.date, "yyyy-MM-dd");

  // 0 = 无预览；1 = 悬停端点；2 = 锚点且在左侧（起点）；3 = 锚点且在右侧（终点）；4 = 起止同一天
  const previewRole = React.useSyncExternalStore(
    previewStore?.subscribe ?? noopSubscribe,
    () => {
      const state = previewStore?.get();
      if (!state || !state.active || !state.minKey || !state.maxKey) return 0;
      if (state.anchorKey === dateKey) {
        if (state.minKey === state.maxKey) return 4;
        return state.anchorKey === state.minKey ? 2 : 3;
      }
      if (state.minKey === dateKey || state.maxKey === dateKey) return 1;
      return 0;
    },
    () => 0
  );

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const selectedSingle =
    modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle;
  const isToday = modifiers.today && !modifiers.selected;
  const isOutside = modifiers.outside && !modifiers.selected;
  const rangeCls = previewRole >= 2 ? "" : rangeClassNames(modifiers);
  const previewClass =
    previewRole === 1
      ? "text-on-primary"
      : previewRole === 2
        ? "rounded-l-(--cell-radius) rounded-r-none bg-primary text-on-primary hover:bg-primary-hover"
        : previewRole === 3
          ? "rounded-r-(--cell-radius) rounded-l-none bg-primary text-on-primary hover:bg-primary-hover"
          : previewRole === 4
            ? "rounded-(--cell-radius) bg-primary text-on-primary hover:bg-primary-hover"
            : undefined;

  return (
    <button
      ref={ref}
      type="button"
      data-date={dateKey}
      data-month-id={day.displayMonthId}
      data-fluid-hover-index={hoverIndex ?? undefined}
      data-range-start={modifiers.range_start ? "true" : undefined}
      data-range-end={modifiers.range_end ? "true" : undefined}
      data-range-middle={modifiers.range_middle ? "true" : undefined}
      data-selected-single={selectedSingle ? "true" : undefined}
      className={cn(
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) cursor-pointer items-center justify-center rounded-(--cell-radius) border-0 bg-transparent p-0 text-sm leading-none font-normal text-default transition-[color,background-color,box-shadow] outline-none ui-focus-ring focus-visible:bg-fill-tertiary disabled:pointer-events-none disabled:bg-transparent disabled:text-tertiary aria-disabled:text-tertiary",
        isOutside && "text-tertiary",
        isToday && "font-semibold text-primary",
        rangeCls,
        previewClass,
        className
      )}
      {...props}
    >
      {renderCell
        ? renderCell(day.date, {
            selected: Boolean(modifiers.selected),
            disabled: Boolean(modifiers.disabled),
            today: Boolean(modifiers.today),
          })
        : children}
      {modifiers.today ? (
        <span
          aria-hidden="true"
          data-slot="calendar-today-dot"
          className="pointer-events-none absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current"
        />
      ) : null}
    </button>
  );
}

/**
 * 纯内联日历面板：封装 react-day-picker，统一公司 Design Token 与样式。
 * 同时服务于 DatePicker（single）与 DateRangePicker（range）。
 */
export function DateCalendar(props: DateCalendarProps) {
  const {
    mode,
    selectedDate,
    selectedRange,
    onSelectDate,
    onSelectRange,
    month,
    defaultMonth,
    onMonthChange,
    numberOfMonths = 1,
    weekStartsOn = 1,
    showOutsideDays = true,
    disabled,
    modifiers,
    startMonth,
    endMonth,
    footer,
    className,
    renderCell,
    onDayMouseEnter,
    onDayMouseLeave,
  } = props;

  const locale = useLocale();
  const isZh = locale.code.toLowerCase().startsWith("zh");
  const defaultClassNames = getDefaultClassNames();

  const rangeContextValue = React.useMemo(
    () => ({
      fromKey: selectedRange?.from ? formatDate(selectedRange.from, "yyyy-MM-dd") : null,
      toKey: selectedRange?.to ? formatDate(selectedRange.to, "yyyy-MM-dd") : null,
    }),
    [selectedRange]
  );

  const classNames = React.useMemo(
    () => ({
      root: cn("w-fit", defaultClassNames.root),
      months: cn("relative flex flex-col gap-4 md:flex-row", defaultClassNames.months),
      month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
      nav: cn(
        "absolute inset-x-0 top-0 z-10 flex w-full items-center justify-between gap-1",
        defaultClassNames.nav
      ),
      button_previous: cn(
        buttonVariants({ variant: "ghost", size: "md" }),
        "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
        defaultClassNames.button_previous
      ),
      button_next: cn(
        buttonVariants({ variant: "ghost", size: "md" }),
        "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
        defaultClassNames.button_next
      ),
      month_caption: cn(
        "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
        defaultClassNames.month_caption
      ),
      caption_label: cn("text-sm font-medium select-none", defaultClassNames.caption_label),
      month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
      weekdays: cn("flex", defaultClassNames.weekdays),
      weekday: cn(
        "flex-1 rounded-(--cell-radius) text-xs font-normal text-tertiary select-none",
        defaultClassNames.weekday
      ),
      week: cn("flex w-full", defaultClassNames.week),
      day: cn(
        "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none",
        defaultClassNames.day
      ),
      day_button: cn(defaultClassNames.day_button),
      today: cn(defaultClassNames.today),
      outside: cn("text-tertiary", defaultClassNames.outside),
      disabled: cn("text-tertiary", defaultClassNames.disabled),
      hidden: cn("invisible", defaultClassNames.hidden),
      footer: cn("text-sm text-tertiary", defaultClassNames.footer),
    }),
    [defaultClassNames]
  );

  const formatters = React.useMemo(
    () => ({
      formatCaption: (date: Date) =>
        isZh
          ? `${date.getFullYear()}年${date.getMonth() + 1}月`
          : `${MONTH_LABELS_EN[date.getMonth()]} ${date.getFullYear()}`,
      formatWeekdayName: (date: Date) =>
        (isZh ? WEEKDAY_LABELS_ZH : WEEKDAY_LABELS_EN)[date.getDay()],
    }),
    [isZh]
  );

  const labels = React.useMemo(
    () => ({
      labelNext: () => locale.datePicker.nextMonth,
      labelPrevious: () => locale.datePicker.previousMonth,
    }),
    [locale.datePicker.nextMonth, locale.datePicker.previousMonth]
  );

  const shared = {
    month,
    defaultMonth,
    onMonthChange,
    weekStartsOn,
    showOutsideDays,
    disabled,
    modifiers,
    startMonth,
    endMonth,
    footer,
    formatters,
    labels,
    onDayMouseEnter,
    onDayMouseLeave,
    className: cn(
      "p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(8)] bg-transparent text-sm",
      className
    ),
    classNames,
    components: { Root: CalendarRoot, Chevron: CalendarChevron, DayButton: CalendarDayButton },
  };

  const rangeValue = selectedRange
    ? { from: selectedRange.from ?? undefined, to: selectedRange.to ?? undefined }
    : undefined;
  const hasRange = Boolean(rangeValue && (rangeValue.from || rangeValue.to));

  return (
    <CalendarRangeContext.Provider value={rangeContextValue}>
      <RenderCellContext.Provider value={renderCell}>
        {mode === "range" ? (
          <DayPicker
            mode="range"
            selected={hasRange ? rangeValue : undefined}
            onSelect={(value) => onSelectRange?.(value)}
            numberOfMonths={numberOfMonths}
            resetOnSelect
            {...shared}
          />
        ) : (
          <DayPicker
            mode="single"
            selected={selectedDate ?? undefined}
            onSelect={(value) => onSelectDate?.(value)}
            {...shared}
          />
        )}
      </RenderCellContext.Provider>
    </CalendarRangeContext.Provider>
  );
}
