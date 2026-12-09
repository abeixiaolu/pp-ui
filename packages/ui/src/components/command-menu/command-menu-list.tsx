"use client";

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
import { KbdGroup } from "../kbd";
import { ScrollArea } from "../scroll-area";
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
        className={cn("max-h-80 w-full", className)}
        viewportClassName={viewportClassName}
        style={style}
        {...props}
      >
        <div
          ref={listRef}
          id={listId}
          role={hasItems ? "listbox" : undefined}
          aria-label={hasItems ? (label ?? locale.common.searchPlaceholder) : undefined}
          data-slot="command-menu-list-content"
          data-fluid-measured={isMeasured ? "" : undefined}
          className="relative p-1.5"
          style={listStyle}
          {...hoverHandlers}
        >
          <FluidHoverHighlight
            activeIndex={highlightIndex}
            itemRects={itemRects}
            isMeasured={isMeasured}
            session={session}
            className="rounded-pp-sm bg-fill-hover"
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
        className={cn("py-1 first:pt-0 last:pb-0", className)}
        {...props}
      >
        {heading ? (
          <div
            id={headingId}
            role="presentation"
            data-slot="command-menu-group-heading"
            className="px-2.5 py-1.5 text-pp-sm font-medium text-assist"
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

    useIsoLayoutEffect(() => {
      const el = itemRef.current;
      if (!el) return;
      registerItem({
        id: itemId,
        element: el,
        disabled,
        onSelectRef,
      });
      return () => unregisterItem(itemId);
    }, [registerItem, unregisterItem, itemId, disabled]);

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
        className={cn(
          "relative z-1 flex w-full cursor-pointer items-center justify-between gap-3 rounded-pp-sm border-0 bg-transparent px-2.5 py-2 text-left text-pp-md text-main outline-none select-none",
          "transition-colors duration-(--pp-duration-enter-fast,120ms) ease-pp-standard",
          "not-in-data-fluid-measured:data-active:bg-fill-hover",
          "data-disabled:cursor-not-allowed data-disabled:text-disable",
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
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          {icon ? (
            <span
              aria-hidden="true"
              className="inline-flex size-4 shrink-0 items-center justify-center text-icon in-data-active:text-main in-data-disabled:text-disable [&>svg]:size-4"
            >
              {icon}
            </span>
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-medium">{children}</span>
            {description ? (
              <span className="truncate text-pp-sm font-normal text-assist in-data-disabled:text-disable">
                {description}
              </span>
            ) : null}
          </span>
        </span>
        {badge || shortcut ? (
          <span className="inline-flex shrink-0 items-center gap-2">
            {badge ? <span className="inline-flex shrink-0 items-center">{badge}</span> : null}
            {shortcut ? <KbdGroup keys={shortcut} variant="subtle" size="sm" /> : null}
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
        role="presentation"
        data-slot="command-menu-empty"
        className={cn(
          "flex min-h-24 items-center justify-center px-4 py-8 text-center text-pp-sm text-assist",
          className
        )}
        {...props}
      >
        {children ?? locale.common.empty}
      </div>
    );
  }
);

CommandMenuEmpty.displayName = "CommandMenuEmpty";
