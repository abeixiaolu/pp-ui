import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type Ref,
} from "react";
import { useLocale } from "../../config/config-provider";
import { useFluidHover } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow } from "../../lib/popup";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { ScrollArea } from "../scroll-area";
import { CommandMenuShortcut } from "./command-menu-tabs";
import { useCommandMenuContext } from "./context";
import type {
  CommandMenuEmptyProps,
  CommandMenuGroupProps,
  CommandMenuItemProps,
  CommandMenuListProps,
} from "./types";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const GROUP_ROLE = "group" as const;
const OPTION_ROLE = "option" as const;

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export const CommandMenuList = forwardRef<HTMLDivElement, CommandMenuListProps>(
  ({ className, viewportClassName, label, style, children, ...props }, ref) => {
    const locale = useLocale();
    const { activeIndex, items, lastListHeight, listId, setActiveIndex, setLastListHeight } =
      useCommandMenuContext();
    const listRef = useRef<HTMLDivElement>(null);
    const prevCountRef = useRef(0);
    const {
      activeIndex: hoverActiveIndex,
      handlers: hoverHandlers,
      isMeasured,
      itemRects,
      registerItem: registerHoverItem,
      session,
    } = useFluidHover(listRef, { isItemDisabled: isDisabledRow });
    const hasItems = items.length > 0;

    useIsoLayoutEffect(() => {
      const nextCount = items.length;
      for (let i = 0; i < nextCount; i += 1) {
        registerHoverItem(i, items[i]?.element ?? null);
      }
      for (let i = nextCount; i < prevCountRef.current; i += 1) {
        registerHoverItem(i, null);
      }
      prevCountRef.current = nextCount;
    }, [items, registerHoverItem]);

    useEffect(() => {
      if (hoverActiveIndex !== null) {
        setActiveIndex(hoverActiveIndex);
      }
    }, [hoverActiveIndex, setActiveIndex]);

    useIsoLayoutEffect(() => {
      const el = listRef.current;
      if (!el || !hasItems) return;

      const measure = () => {
        const height = Math.round(el.getBoundingClientRect().height || el.offsetHeight);
        if (height > 0) {
          setLastListHeight(height);
        }
      };

      measure();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [hasItems, items.length, setLastListHeight]);

    const highlightIndex = hoverActiveIndex ?? (activeIndex >= 0 ? activeIndex : null);

    const listStyle: CSSProperties | undefined =
      !hasItems && lastListHeight !== null && lastListHeight > 0
        ? { minHeight: `${lastListHeight}px` }
        : undefined;

    return (
      <ScrollArea
        ref={ref}
        data-slot="command-menu-list"
        className={cn(
          "scroll-divider flex min-h-0 w-full flex-1 flex-col border-t border-separate-line/60",
          "[&::before]:-top-px! [&:last-child::after]:hidden!",
          className
        )}
        viewportClassName={cn(
          "min-h-0 flex-1 scroll-fade [&>div]:min-w-0! [&>div[style]]:block! [--scroll-fade-size:32px]",
          viewportClassName
        )}
        style={style}
        {...props}
      >
        <div
          ref={listRef}
          id={listId}
          role={hasItems ? "listbox" : undefined}
          aria-label={hasItems ? (label ?? locale.common.searchPlaceholder) : undefined}
          data-slot="command-menu-list-content"
          data-empty={hasItems ? undefined : ""}
          data-fluid-measured={isMeasured ? "" : undefined}
          className="relative flex flex-col gap-1 p-1 outline-none data-empty:justify-center data-empty:p-0"
          style={listStyle}
          {...hoverHandlers}
        >
          <FluidHoverHighlight
            activeIndex={highlightIndex}
            itemRects={itemRects}
            isMeasured={isMeasured}
            session={session}
            className="rounded-pp-md bg-fill-hover"
          />
          {children}
        </div>
      </ScrollArea>
    );
  }
);

CommandMenuList.displayName = "CommandMenuList";

export const CommandMenuGroup = forwardRef<HTMLDivElement, CommandMenuGroupProps>(
  ({ className, heading, children, ...props }, ref) => {
    const headingId = useId();

    return (
      <div
        ref={ref}
        role={GROUP_ROLE}
        aria-labelledby={heading ? headingId : undefined}
        data-slot="command-menu-group"
        className={cn("flex flex-col gap-0.5", className)}
        {...props}
      >
        {heading ? (
          <div
            id={headingId}
            role="presentation"
            data-slot="command-menu-group-heading"
            className="flex h-7 shrink-0 items-center px-2 text-pp-body-compact text-assist"
          >
            {heading}
          </div>
        ) : null}
        {children}
      </div>
    );
  }
);

CommandMenuGroup.displayName = "CommandMenuGroup";

export const CommandMenuItem = forwardRef<HTMLButtonElement, CommandMenuItemProps>(
  (
    {
      id,
      className,
      icon,
      description,
      shortcut,
      badge,
      active,
      disabled = false,
      destructive = false,
      action,
      onSelect,
      onClick,
      onMouseDown,
      onMouseEnter,
      children,
      ...props
    },
    ref
  ) => {
    const autoId = useId();
    const itemId = id ?? autoId;
    const { activeId, registerItem, setActiveId, unregisterItem } = useCommandMenuContext();
    const itemRef = useRef<HTMLButtonElement>(null);
    const onSelectRef = useRef(onSelect);
    onSelectRef.current = onSelect;
    const resolvedAction =
      action ??
      (typeof children === "string" || typeof children === "number" ? String(children) : undefined);

    useIsoLayoutEffect(() => {
      const el = itemRef.current;
      if (!el) return;
      registerItem({
        id: itemId,
        element: el,
        disabled,
        action: resolvedAction,
        onSelectRef,
      });
      return () => unregisterItem(itemId);
    }, [registerItem, unregisterItem, itemId, disabled, resolvedAction]);

    const isActive = active ?? (activeId !== null && activeId === itemId);

    return (
      <button
        ref={(node) => {
          itemRef.current = node;
          assignRef(ref, node);
        }}
        type="button"
        id={itemId}
        role={OPTION_ROLE}
        tabIndex={-1}
        aria-selected={isActive}
        aria-disabled={disabled || undefined}
        data-slot="command-menu-item"
        data-active={isActive ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-destructive={destructive ? "" : undefined}
        className={cn(
          "relative z-1 flex h-9 w-full shrink-0 cursor-pointer items-center gap-2 rounded-pp-md border-0 bg-transparent px-2 text-left text-pp-md outline-none select-none",
          "transition-[color] duration-(--pp-duration-fast,80ms) ease-pp-standard",
          destructive
            ? "text-error/80 data-active:text-error"
            : "text-assist data-active:text-main",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          className
        )}
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
        }}
        onMouseEnter={(event) => {
          if (!disabled) {
            setActiveId(itemId);
          }
          onMouseEnter?.(event);
        }}
        onClick={(event) => {
          if (disabled) return;
          onClick?.(event);
          onSelect?.();
        }}
        {...props}
      >
        {icon ? (
          <span
            aria-hidden="true"
            className="inline-flex size-4 shrink-0 items-center justify-center transition-[color] duration-(--pp-duration-fast,80ms) [&>svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="-my-1 truncate py-1 [text-box:trim-both_cap_alphabetic]">
            {children}
          </span>
          {description ? (
            <span className="-my-1 min-w-0 truncate py-1 text-assist [text-box:trim-both_cap_alphabetic]">
              {description}
            </span>
          ) : null}
        </span>
        {badge || shortcut ? (
          <span className="ml-auto inline-flex shrink-0 items-center gap-2 align-middle">
            {badge ? <span className="inline-flex shrink-0 items-center">{badge}</span> : null}
            {shortcut ? <CommandMenuShortcut keys={shortcut} className="ml-0" /> : null}
          </span>
        ) : null}
      </button>
    );
  }
);

CommandMenuItem.displayName = "CommandMenuItem";

export const CommandMenuEmpty = forwardRef<HTMLDivElement, CommandMenuEmptyProps>(
  ({ className, children, ...props }, ref) => {
    const locale = useLocale();

    return (
      <div
        ref={ref}
        aria-live="polite"
        data-slot="command-menu-empty"
        className={cn("px-3 py-6 text-center text-pp-md text-assist", className)}
        {...props}
      >
        {children ?? locale.common.empty}
      </div>
    );
  }
);

CommandMenuEmpty.displayName = "CommandMenuEmpty";
