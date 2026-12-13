"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cva } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/merge-refs";
import { spring, exitFallbackMs } from "../lib/springs";
import { isDisabledRow, popupMotionClass } from "../lib/popup";
import { useFluidHover } from "../hooks/use-fluid-hover";
import { useFluidHoverKeyboard } from "../hooks/use-fluid-hover-keyboard";
import {
  FluidHoverListProvider,
  useFluidHoverListItem,
} from "../hooks/use-fluid-hover-list-context";
import { FluidHoverHighlight } from "./fluid-hover-highlight";

import { useLocale } from "../config/config-provider";
import { IconSlot } from "../config/icon-context";

type SelectActions = SelectPrimitive.Root.Actions;

/** 选中确认窗口：勾画完、背景滑到位后再退场。 */
const ACK_MS = 300;
/** 底座不给关闭原因时，用「值变化后多久关闭」推断是否为选中关闭。 */
const PICK_WINDOW_MS = 100;

const SelectExitContext = React.createContext<{
  /** 视觉开合状态：驱动面板动画，不直接传给底座。 */
  open: boolean;
  /** 每次重新打开递增，用于丢弃上一次打开时测量的选中背景坐标。 */
  openCount: number;
  /** 退场动画结束（或兜底超时）后释放底座挂载。 */
  release: () => void;
} | null>(null);

/** 已选值状态，供触发器上的 `allowClear` 判断与清空。 */
const SelectContext = React.createContext<{
  value: unknown;
  hasValue: boolean;
  disabled: boolean;
  readOnly: boolean;
  clearValue: (event: React.MouseEvent<HTMLButtonElement>) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  triggerSize: SelectSize;
  setTriggerSize: (size: SelectSize) => void;
  /** 指针操作后把焦点还给触发器，并临时压掉 focus ring。 */
  focusTrigger: (suppressRing?: boolean) => void;
} | null>(null);

const motionConflictKeys = [
  "onDrag",
  "onDragStart",
  "onDragEnd",
  "onAnimationStart",
  "onAnimationEnd",
  "onAnimationIteration",
] as const;

function omitMotionProps<T extends object>(props: T) {
  const next = { ...props } as Record<string, unknown>;
  for (const key of motionConflictKeys) {
    delete next[key];
  }
  return next as Omit<T, (typeof motionConflictKeys)[number]>;
}

/** 清除按钮不是原语触发的变更，这里补齐原语回调所需的事件详情。 */
function createClearEventDetails(
  event: React.MouseEvent<HTMLButtonElement>
): SelectPrimitive.Root.ChangeEventDetails {
  return {
    reason: "imperativeAction",
    event: event.nativeEvent,
    cancel: () => {},
    allowPropagation: () => {},
    isCanceled: false,
    isPropagationAllowed: false,
    trigger: event.currentTarget,
  } as unknown as SelectPrimitive.Root.ChangeEventDetails;
}

interface SelectRowRect {
  top: number;
  left: number;
  width: number;
  height: number;
  borderRadius: string;
}

/**
 * 用 offset* 计算行相对列表容器的矩形，避免 getBoundingClientRect 带入滚动与动画 transform。
 * 行可能嵌在分组等定位祖先里，逐级累加 offset，直到回到列表容器。
 */
function measureRowRect(element: HTMLElement, container: HTMLElement): SelectRowRect {
  let top = element.offsetTop;
  let left = element.offsetLeft;
  let ancestor = element.offsetParent as HTMLElement | null;
  while (ancestor && ancestor !== container && container.contains(ancestor)) {
    top += ancestor.offsetTop + ancestor.clientTop;
    left += ancestor.offsetLeft + ancestor.clientLeft;
    ancestor = ancestor.offsetParent as HTMLElement | null;
  }
  return {
    top,
    left,
    width: element.offsetWidth,
    height: element.offsetHeight,
    borderRadius: getComputedStyle(element).borderRadius || "var(--radius-md)",
  };
}

/** 选中背景与勾选容器的尺寸档位。 */
const CHECK_SIZE_DEFAULT = 16;
const CHECK_SIZE_COMPACT = 14;

/** Select 只支持单选；`multiple` 从公开 API 中移除。 */
export type SelectProps<Value> = Omit<SelectPrimitive.Root.Props<Value, false>, "multiple">;

export type SelectSize = "sm" | "md" | "lg";
export type SelectVariant = "outlined" | "filled" | "borderless" | "underlined";

const selectTriggerVariants = cva(
  "group/select-trigger data-placeholder:text-muted-foreground *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*='size-'])]:size-4 flex w-fit max-w-full items-center justify-between gap-1.5 whitespace-nowrap border py-1 pr-2 pl-2.5 text-sm shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none data-[focus-ring-suppressed]:focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        outlined:
          "rounded-md border-input bg-transparent hover:border-primary-hover focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 disabled:border-border disabled:bg-muted",
        filled:
          "rounded-md border-transparent bg-muted/60 hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-ring data-popup-open:ring-3 data-popup-open:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 disabled:border-transparent disabled:bg-muted",
        borderless:
          "rounded-md border-transparent bg-transparent shadow-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 disabled:border-transparent disabled:bg-muted",
        underlined:
          "rounded-none border-x-0 border-t-0 border-b-input bg-transparent shadow-none hover:border-b-primary-hover focus-visible:border-b-ring data-popup-open:border-b-ring aria-invalid:border-b-destructive dark:aria-invalid:border-b-destructive/50 disabled:border-b-border disabled:bg-muted",
      },
      size: {
        sm: "h-control-sm",
        md: "h-control-md",
        lg: "h-control-lg",
      },
    },
    defaultVariants: {
      variant: "outlined",
      size: "md",
    },
  }
);

/** 清除按钮出现在箭头左侧，箭头与值文本之间预留固定间距。 */
const clearIconGapClass = "ml-[22px]";
const clearButtonPositionClass = "right-[30px]";

/** 只同步影响宽度的工具类，宽度由外层 wrapper 决定。 */
const wrapperSizingPattern =
  /^(?:[a-z0-9-]+:)*(?:w-|min-w-|max-w-|basis-|flex-(?:1|auto|initial|none)$|grow(?:-0)?$|shrink(?:-0)?$)/;

function wrapperSizingClasses(className?: string) {
  if (!className) return "";
  return className
    .split(/\s+/)
    .filter((token) => wrapperSizingPattern.test(token))
    .join(" ");
}

function Select<Value>({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled = false,
  readOnly = false,
  children,
  ...rest
}: SelectProps<Value>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  /**
   * 视觉状态与底座状态分离：`open` 驱动动画，`primitiveOpen` 控制底座 Portal。
   * 选中确认期间视觉仍为打开，底座也保持打开；视觉退场播完后才释放底座。
   */
  const [primitiveOpen, setPrimitiveOpen] = React.useState(open);
  if (open && !primitiveOpen) {
    // 受控 open 由外部直接打开时，底座也要同步进入打开态。
    setPrimitiveOpen(true);
  }
  const [openCount, setOpenCount] = React.useState(open ? 1 : 0);
  const previousOpenRef = React.useRef(open);
  if (open !== previousOpenRef.current) {
    previousOpenRef.current = open;
    if (open) setOpenCount((count) => count + 1);
  }

  const innerActionsRef = React.useRef<SelectActions | null>(null);
  const actionsRef = React.useMemo<React.RefObject<SelectActions | null>>(() => {
    if (!actionsRefProp) return innerActionsRef;
    return {
      get current() {
        return innerActionsRef.current;
      },
      set current(value) {
        innerActionsRef.current = value;
        actionsRefProp.current = value;
      },
    };
  }, [actionsRefProp]);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const [triggerSize, setTriggerSizeState] = React.useState<SelectSize>("md");
  const setTriggerSize = React.useCallback((size: SelectSize) => {
    setTriggerSizeState((current) => (current === size ? current : size));
  }, []);
  const focusRingCleanupRef = React.useRef<(() => void) | null>(null);
  /** 指针选中后焦点回到触发器，但下一次按键前不显示 focus ring。 */
  const focusTrigger = React.useCallback((suppressRing = false) => {
    const element = triggerRef.current;
    if (!element) return;
    focusRingCleanupRef.current?.();
    focusRingCleanupRef.current = null;
    if (suppressRing) {
      element.setAttribute("data-focus-ring-suppressed", "");
      // 内联清掉 Tailwind 的 ring 变量，并暂时停掉 box-shadow 过渡，
      // 确保各 variant 的 focus ring 都不会闪一下；下一次按键时恢复。
      const previousTransition = element.style.transition;
      element.style.transition = "none";
      element.style.setProperty("--tw-ring-shadow", "0 0 #0000");
      element.style.setProperty("--tw-inset-ring-shadow", "0 0 #0000");
      element.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        if (previousTransition) element.style.transition = previousTransition;
        else element.style.removeProperty("transition");
      });
      const clear = () => {
        element.removeAttribute("data-focus-ring-suppressed");
        element.style.removeProperty("--tw-ring-shadow");
        element.style.removeProperty("--tw-inset-ring-shadow");
        if (previousTransition) element.style.transition = previousTransition;
        else element.style.removeProperty("transition");
        window.removeEventListener("keydown", clear, true);
        focusRingCleanupRef.current = null;
      };
      focusRingCleanupRef.current = clear;
      window.addEventListener("keydown", clear, true);
      return;
    }
    element.focus({ preventScroll: true });
  }, []);
  React.useEffect(
    () => () => {
      focusRingCleanupRef.current?.();
    },
    []
  );

  const pickedAtRef = React.useRef(0);
  const lastInputWasPointerRef = React.useRef(false);
  const lastPickWasPointerRef = React.useRef(false);
  React.useEffect(() => {
    const onPointerDown = () => {
      lastInputWasPointerRef.current = true;
    };
    const onKeyDown = () => {
      lastInputWasPointerRef.current = false;
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);
  const ackTimerRef = React.useRef<number | null>(null);
  const ackDetailsRef = React.useRef<SelectPrimitive.Root.OpenChangeEventDetails | null>(null);
  const pickedCloseRef = React.useRef(false);

  const clearAck = React.useCallback(() => {
    if (ackTimerRef.current !== null) {
      clearTimeout(ackTimerRef.current);
      ackTimerRef.current = null;
    }
  }, []);

  const commitVisualOpen = React.useCallback(
    (next: boolean, details: SelectPrimitive.Root.OpenChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange]
  );

  /** 选中确认：先让勾与背景完成，再启动面板退场；新的选中会重置计时。 */
  const scheduleAck = React.useCallback(
    (details: SelectPrimitive.Root.OpenChangeEventDetails) => {
      clearAck();
      ackDetailsRef.current = details;
      pickedCloseRef.current = true;
      ackTimerRef.current = window.setTimeout(() => {
        ackTimerRef.current = null;
        const pending = ackDetailsRef.current;
        ackDetailsRef.current = null;
        if (pending) commitVisualOpen(false, pending);
      }, ACK_MS);
    },
    [clearAck, commitVisualOpen]
  );

  const handleOpenChange = (
    next: boolean,
    details: SelectPrimitive.Root.OpenChangeEventDetails
  ) => {
    if (next) {
      clearAck();
      ackDetailsRef.current = null;
      pickedCloseRef.current = false;
      setPrimitiveOpen(true);
      commitVisualOpen(true, details);
      return;
    }

    // 每次关闭都先阻止底座自行卸载，退场由视觉 open + release 控制。
    details.preventUnmountOnClose();

    const reason = details.reason;
    const isPick =
      reason === "item-press" ||
      (!reason && performance.now() - pickedAtRef.current < PICK_WINDOW_MS);

    if (isPick) {
      scheduleAck(details);
      return;
    }

    // Escape、点击外部、再点触发器、焦点移出：立即退场，并取消待执行的确认延迟。
    clearAck();
    ackDetailsRef.current = null;
    pickedCloseRef.current = false;
    commitVisualOpen(false, details);
  };

  const isControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<Value | null>(
    () => defaultValue ?? null
  );
  const currentValue = isControlled ? valueProp : uncontrolledValue;

  const handleValueChange = React.useCallback(
    (next: Value | null, eventDetails: SelectPrimitive.Root.ChangeEventDetails) => {
      pickedAtRef.current = performance.now();
      lastPickWasPointerRef.current = lastInputWasPointerRef.current;
      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(next, eventDetails);
      // 连续选中时，重新开始确认窗口，避免第一次选中的旧计时提前关闭面板。
      if (eventDetails.reason === "item-press" && ackTimerRef.current !== null) {
        const pending = ackDetailsRef.current;
        if (pending) scheduleAck(pending);
      }
    },
    [isControlled, onValueChange, scheduleAck]
  );

  const clearValue = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (!isControlled) setUncontrolledValue(null);
      onValueChange?.(null, createClearEventDetails(event));
    },
    [isControlled, onValueChange]
  );

  const primitiveOpenRef = React.useRef(primitiveOpen);
  primitiveOpenRef.current = primitiveOpen;
  const releasePendingRef = React.useRef(false);
  const release = React.useCallback(() => {
    if (!primitiveOpenRef.current) return;
    releasePendingRef.current = true;
    setPrimitiveOpen(false);
  }, []);

  // 等底座真正收到 open=false 后再强制卸载；在同一个批次里调 unmount 会被
  // useUnmountAfterClose 的 pending 分支吞掉。
  React.useLayoutEffect(() => {
    if (primitiveOpen || !releasePendingRef.current) return;
    releasePendingRef.current = false;
    innerActionsRef.current?.unmount();
  }, [primitiveOpen]);

  const exit = React.useMemo(() => ({ open, openCount, release }), [open, openCount, release]);

  React.useEffect(() => {
    if (!open) clearAck();
  }, [open, clearAck]);

  React.useEffect(() => () => clearAck(), [clearAck]);

  React.useEffect(() => {
    if (open || !pickedCloseRef.current) return;
    pickedCloseRef.current = false;
    focusTrigger(lastPickWasPointerRef.current);
  }, [open, focusTrigger]);

  const selectContext = React.useMemo(
    () => ({
      value: currentValue,
      hasValue: currentValue != null,
      disabled,
      readOnly,
      clearValue,
      triggerRef,
      triggerSize,
      setTriggerSize,
      focusTrigger,
    }),
    [
      currentValue,
      disabled,
      readOnly,
      clearValue,
      triggerRef,
      triggerSize,
      setTriggerSize,
      focusTrigger,
    ]
  );

  return (
    <SelectExitContext.Provider value={exit}>
      <SelectContext.Provider value={selectContext}>
        <SelectPrimitive.Root
          data-slot="select"
          open={primitiveOpen}
          onOpenChange={handleOpenChange}
          actionsRef={actionsRef}
          value={currentValue}
          onValueChange={handleValueChange}
          disabled={disabled}
          readOnly={readOnly}
          {...rest}
        >
          {children}
        </SelectPrimitive.Root>
      </SelectContext.Provider>
    </SelectExitContext.Provider>
  );
}

Select.displayName = "Select";

export type SelectGroupProps = SelectPrimitive.Group.Props;

function SelectGroup({ className, ...props }: SelectGroupProps) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  );
}

SelectGroup.displayName = "SelectGroup";

export type SelectValueProps = SelectPrimitive.Value.Props;

function SelectValue({ className, ...props }: SelectValueProps) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex min-w-0 flex-1 truncate text-left", className)}
      {...props}
    />
  );
}

SelectValue.displayName = "SelectValue";

export type SelectTriggerProps = Omit<
  React.ComponentProps<typeof SelectPrimitive.Trigger>,
  "size" | "className"
> &
  React.RefAttributes<HTMLButtonElement> & {
    className?: string;
    /**
     * Control height. `sm` 24px, `md` 34px, `lg` 40px, aligned with Input and Button.
     * `default` is deprecated and maps to `md`.
     * @zh 控件高度。`sm` 24px、`md` 34px、`lg` 40px，与 Input / Button 对齐。`default` 已废弃，映射为 `md`。
     * @default "md"
     */
    size?: SelectSize | "default";
    /**
     * Shape of the trigger. Shape only, not a semantic hierarchy.
     * @zh 触发器形态，仅表达外观，不是语义层级。
     * @default "outlined"
     */
    variant?: SelectVariant;
    /**
     * Shows a clear button when a value is selected. Hidden when disabled or read-only.
     * @zh 有选中值时显示清除按钮；禁用或只读时不渲染。
     * @default false
     */
    allowClear?: boolean;
    /**
     * Shows a spinner instead of the chevron and sets `aria-busy`.
     * @zh 显示加载中的 spinner 并设置 `aria-busy`。
     * @default false
     */
    loading?: boolean;
  };

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  function SelectTrigger(
    {
      className,
      size = "md",
      variant = "outlined",
      allowClear = false,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) {
    const locale = useLocale();
    const context = React.useContext(SelectContext);
    const sharedTriggerRef = context?.triggerRef;
    const setTriggerSize = context?.setTriggerSize;
    const resolvedSize: SelectSize = size === "default" ? "md" : size;
    const isDisabled = disabled || context?.disabled || false;
    const isReadOnly = context?.readOnly || false;
    const showClear = allowClear && (context?.hasValue ?? false) && !isDisabled && !isReadOnly;
    const wrapperSizing = wrapperSizingClasses(className);

    const setTriggerRefs = React.useCallback(
      (node: HTMLButtonElement | null) => {
        if (sharedTriggerRef) sharedTriggerRef.current = node;
        mergeRefs(ref)(node);
      },
      [sharedTriggerRef, ref]
    );

    React.useEffect(() => {
      setTriggerSize?.(resolvedSize);
    }, [setTriggerSize, resolvedSize]);

    function handleClear(event: React.MouseEvent<HTMLButtonElement>) {
      event.preventDefault();
      event.stopPropagation();
      context?.clearValue(event);
      context?.focusTrigger(true);
    }

    const trigger = (
      <SelectPrimitive.Trigger
        ref={setTriggerRefs}
        data-slot="select-trigger"
        data-size={resolvedSize}
        data-variant={variant}
        data-loading={loading || undefined}
        aria-busy={loading || undefined}
        disabled={disabled}
        className={cn(selectTriggerVariants({ variant, size: resolvedSize }), className)}
        {...props}
      >
        {children}
        <SelectPrimitive.Icon
          render={
            loading ? (
              <IconSlot
                name="spinner"
                className={cn("text-muted-foreground size-4", allowClear && clearIconGapClass)}
                aria-hidden="true"
                data-slot="select-trigger-spinner"
              />
            ) : (
              <IconSlot
                name="chevron-down"
                className={cn(
                  "text-muted-foreground size-4 transition-transform duration-150 group-data-popup-open/select-trigger:rotate-180 motion-reduce:transition-none",
                  allowClear && clearIconGapClass
                )}
                aria-hidden="true"
              />
            )
          }
        />
      </SelectPrimitive.Trigger>
    );

    if (!allowClear) {
      return trigger;
    }

    return (
      <span
        data-slot="select-trigger-wrapper"
        className={cn(
          "relative inline-flex w-fit min-w-0 max-w-full items-center *:data-[slot=select-trigger]:max-w-full",
          wrapperSizing
        )}
      >
        {trigger}
        {showClear ? (
          <button
            type="button"
            aria-label={locale.common.clear}
            data-slot="select-trigger-clear"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
            className={cn(
              "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute top-1/2 flex size-4 -translate-y-1/2 items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-2",
              clearButtonPositionClass
            )}
          >
            <IconSlot name="close" size={resolvedSize === "sm" ? 12 : 14} aria-hidden="true" />
          </button>
        ) : null}
      </span>
    );
  }
);

SelectTrigger.displayName = "SelectTrigger";

export type SelectContentProps = SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >;

const selectPopupClass =
  "bg-popover text-popover-foreground ring-foreground/10 min-w-36 rounded-md shadow-md ring-1 relative **:data-[slot$=-separator]:bg-foreground/5 **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground! isolate z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-x-hidden overflow-y-auto";

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: SelectContentProps) {
  const exit = React.useContext(SelectExitContext);
  const exitOpen = exit?.open ?? true;
  const openCount = exit?.openCount ?? 0;
  const release = exit?.release;
  const selection = React.useContext(SelectContext);
  const currentValue = selection?.value;
  const reduceMotion = useReducedMotion() ?? false;
  const listRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, { isItemDisabled: isDisabledRow, gapClick: true });
  const { handlers, registerItem, remeasure } = hover;
  const keyboardRef = useFluidHoverKeyboard(hover.setActiveIndex);

  const [rows, setRows] = React.useState<SelectRowRect[] | null>(null);
  const [checkedIndex, setCheckedIndex] = React.useState<number | null>(null);
  const [measuredCount, setMeasuredCount] = React.useState(-1);
  const [exitComplete, setExitComplete] = React.useState(false);
  const hasOpenedRef = React.useRef(false);
  if (exitOpen) {
    hasOpenedRef.current = true;
    if (exitComplete) setExitComplete(false);
  }

  React.useEffect(() => {
    if (!exitOpen) return;
    remeasure();
  }, [exitOpen, remeasure]);

  // 打开时量一次所有行；量完之前不挂选中背景，避免先出现在错误坐标再滑过去。
  const measureRows = React.useCallback(() => {
    const container = listRef.current;
    if (!container) return false;
    const elements = Array.from(
      container.querySelectorAll<HTMLElement>("[data-slot='select-item']")
    );
    setRows(elements.map((element) => measureRowRect(element, container)));
    const index = elements.findIndex((element) => element.hasAttribute("data-selected"));
    setCheckedIndex(index === -1 ? null : index);
    setMeasuredCount(openCount);
    return true;
  }, [openCount]);

  React.useLayoutEffect(() => {
    if (!exitOpen) return;
    // Portal 内容可能比本组件的 effect 晚一帧挂载，最多重试三帧再测量。
    let raf = 0;
    const attempt = (left: number) => {
      if (measureRows() || left <= 1) return;
      raf = requestAnimationFrame(() => attempt(left - 1));
    };
    attempt(3);
    return () => cancelAnimationFrame(raf);
  }, [exitOpen, openCount, measureRows]);

  // 值变化不重新测量行：只切换 checkedIndex，让单块背景从旧行滑到新行。
  // Base UI 的 data-selected 在提交后由 store 同步，延后一帧读取最终选中项。
  React.useLayoutEffect(() => {
    if (!exitOpen || measuredCount !== openCount) return;
    const frame = requestAnimationFrame(() => {
      const container = listRef.current;
      if (!container) return;
      const elements = Array.from(
        container.querySelectorAll<HTMLElement>("[data-slot='select-item']")
      );
      const index = elements.findIndex((element) => element.hasAttribute("data-selected"));
      const next = index === -1 ? null : index;
      setCheckedIndex((current) => (current === next ? current : next));
    });
    return () => cancelAnimationFrame(frame);
  }, [currentValue, exitOpen, measuredCount, openCount]);

  const checkedRect =
    exitOpen && measuredCount === openCount && checkedIndex !== null
      ? (rows?.[checkedIndex] ?? null)
      : null;

  const finishExit = React.useCallback(() => {
    setExitComplete(true);
    release?.();
  }, [release]);

  // 退场动画播完后释放底座；后台标签页 rAF 停摆或 pagehide 时用兜底直接释放。
  React.useEffect(() => {
    if (exitOpen || !hasOpenedRef.current) return;
    const releaseNow = () => finishExit();
    const id = window.setTimeout(releaseNow, exitFallbackMs(spring.fast));
    window.addEventListener("pagehide", releaseNow);
    return () => {
      clearTimeout(id);
      window.removeEventListener("pagehide", releaseNow);
    };
  }, [exitOpen, finishExit]);

  // 显式门控：即使底座因 preventUnmountOnClose 未能自行卸载，退场结束后也一定移除弹层。
  if (!exitOpen && exitComplete) return null;

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          {...props}
          render={(popupProps) => {
            const {
              style: baseStyle,
              ref: popupRef,
              ...baseProps
            } = popupProps as React.HTMLAttributes<HTMLDivElement> & {
              ref?: React.Ref<HTMLDivElement>;
            };
            const rest = omitMotionProps(baseProps);
            const enterY = reduceMotion ? 0 : "var(--popup-enter-y)";
            const scaleY = reduceMotion ? 1 : 0.96;
            return (
              <motion.div
                {...rest}
                ref={popupRef}
                className={cn(selectPopupClass, popupMotionClass, className)}
                style={baseStyle as React.CSSProperties | undefined}
                initial={{ opacity: 0, y: enterY, scaleY }}
                animate={
                  exitOpen ? { opacity: 1, y: 0, scaleY: 1 } : { opacity: 0, y: enterY, scaleY }
                }
                transition={
                  reduceMotion ? spring.fast.exit : exitOpen ? spring.fast : spring.fast.exit
                }
                onAnimationComplete={() => {
                  if (!exitOpen) finishExit();
                }}
              >
                <SelectScrollUpButton />
                <div
                  ref={mergeRefs(listRef, keyboardRef)}
                  className="relative min-h-0 flex-1"
                  onMouseEnter={handlers.onMouseEnter}
                  onMouseMove={handlers.onMouseMove}
                  onMouseLeave={handlers.onMouseLeave}
                  onClick={handlers.onClick}
                >
                  {checkedRect ? (
                    <motion.div
                      data-slot="select-selection-background"
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        top: checkedRect.top,
                        left: checkedRect.left,
                        width: checkedRect.width,
                        height: checkedRect.height,
                        borderRadius: checkedRect.borderRadius,
                      }}
                      transition={reduceMotion ? { duration: 0 } : spring.moderate}
                      className="bg-active pointer-events-none absolute z-0"
                    />
                  ) : null}
                  <FluidHoverHighlight
                    hover={hover}
                    hidden={!exitOpen}
                    className="rounded-md z-0"
                  />
                  <FluidHoverListProvider registerItem={registerItem}>
                    <SelectPrimitive.List>{children}</SelectPrimitive.List>
                  </FluidHoverListProvider>
                </div>
                <SelectScrollDownButton />
              </motion.div>
            );
          }}
        />
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

SelectContent.displayName = "SelectContent";

export type SelectLabelProps = SelectPrimitive.GroupLabel.Props;

function SelectLabel({ className, ...props }: SelectLabelProps) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

SelectLabel.displayName = "SelectLabel";

export type SelectItemProps = SelectPrimitive.Item.Props & React.RefAttributes<HTMLDivElement>;

const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { className, children, ...props },
  ref
) {
  const itemRef = React.useRef<HTMLDivElement | null>(null);
  const index = useFluidHoverListItem(itemRef);
  const context = React.useContext(SelectContext);
  const reduceMotion = useReducedMotion() ?? false;
  const checkSize = context?.triggerSize === "sm" ? CHECK_SIZE_COMPACT : CHECK_SIZE_DEFAULT;
  return (
    <SelectPrimitive.Item
      ref={mergeRefs(itemRef, ref)}
      data-slot="select-item"
      data-fluid-hover-index={index}
      className={cn(
        "text-muted-foreground gap-2 rounded-md in-data-[slot=select-group]:rounded-[max(0px,calc(var(--radius-md)-4px))] py-1.5 pr-8 pl-2 text-sm transition-colors duration-[80ms] ease-out [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative z-10 flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-[selected]:font-medium data-[selected]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-[1.5] [&_svg]:transition-[stroke-width,color] [&_svg]:duration-[80ms] data-[selected]:[&_svg]:stroke-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText
        data-slot="select-item-text"
        className="flex min-w-0 flex-1 gap-2 truncate"
      >
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        keepMounted
        data-slot="select-item-check"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-2 flex items-center justify-center",
          checkSize === CHECK_SIZE_COMPACT ? "size-3.5" : "size-4"
        )}
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            <AnimatePresence initial={false}>
              {state.selected ? (
                <motion.svg
                  key="check"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="block size-full"
                >
                  <motion.path
                    d="M4 12L9 17L20 6"
                    initial={{ pathLength: 0 }}
                    animate={{
                      pathLength: 1,
                      transition: { duration: reduceMotion ? 0 : 0.08, ease: "easeOut" },
                    }}
                    exit={{
                      pathLength: 0,
                      transition: { duration: reduceMotion ? 0 : 0.04, ease: "easeIn" },
                    }}
                  />
                </motion.svg>
              ) : null}
            </AnimatePresence>
          </span>
        )}
      />
    </SelectPrimitive.Item>
  );
});

SelectItem.displayName = "SelectItem";

export type SelectSeparatorProps = SelectPrimitive.Separator.Props;

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("bg-border -mx-1 my-1 h-px pointer-events-none", className)}
      {...props}
    />
  );
}

SelectSeparator.displayName = "SelectSeparator";

export type SelectEmptyProps = React.ComponentProps<"div">;

function SelectEmpty({ className, children, ...props }: SelectEmptyProps) {
  const locale = useLocale();
  return (
    <div
      data-slot="select-empty"
      className={cn("text-muted-foreground py-6 text-center text-sm", className)}
      {...props}
    >
      {children ?? locale.common.empty}
    </div>
  );
}

SelectEmpty.displayName = "SelectEmpty";

export type SelectScrollUpButtonProps = React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>;

function SelectScrollUpButton({ className, ...props }: SelectScrollUpButtonProps) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 top-0 w-full",
        className
      )}
      {...props}
    >
      <IconSlot name="chevron-up" />
    </SelectPrimitive.ScrollUpArrow>
  );
}

SelectScrollUpButton.displayName = "SelectScrollUpButton";

export type SelectScrollDownButtonProps = React.ComponentProps<
  typeof SelectPrimitive.ScrollDownArrow
>;

function SelectScrollDownButton({ className, ...props }: SelectScrollDownButtonProps) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 bottom-0 w-full",
        className
      )}
      {...props}
    >
      <IconSlot name="chevron-down" />
    </SelectPrimitive.ScrollDownArrow>
  );
}

SelectScrollDownButton.displayName = "SelectScrollDownButton";

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectEmpty,
};
