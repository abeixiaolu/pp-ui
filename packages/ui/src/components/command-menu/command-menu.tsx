"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useLocale } from "../../config/config-provider";
import { IconSlot } from "../../config/icon-context";
import { cn } from "../../lib/cn";
import { Dialog, DialogContent } from "../dialog";
import { Input } from "../input";
import { CommandMenuContext, useCommandMenuContext } from "./context";
import type {
  CommandMenuDialogProps,
  CommandMenuFooterProps,
  CommandMenuInputProps,
  CommandMenuItemRecord,
  CommandMenuProps,
} from "./types";

const COMBOBOX_ROLE = "combobox" as const;

function compareDomOrder(a: CommandMenuItemRecord, b: CommandMenuItemRecord): number {
  if (a.element === b.element) return 0;
  const pos = a.element.compareDocumentPosition(b.element);
  if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}

export function CommandMenuDialog({
  size = "lg",
  label,
  contentClassName,
  backdropClassName,
  container,
  keepMounted,
  children,
  ...props
}: CommandMenuDialogProps) {
  const locale = useLocale();

  return (
    <Dialog {...props}>
      <DialogContent
        size={size}
        showClose={false}
        aria-label={label ?? locale.common.searchPlaceholder}
        className={cn("overflow-hidden p-0", contentClassName)}
        backdropClassName={backdropClassName}
        container={container}
        keepMounted={keepMounted}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

CommandMenuDialog.displayName = "CommandMenuDialog";

export const CommandMenu = forwardRef<HTMLDivElement, CommandMenuProps>(
  ({ className, loop = true, children, ...props }, ref) => {
    const listId = useId();
    const registryRef = useRef(new Map<string, CommandMenuItemRecord>());
    const [items, setItems] = useState<CommandMenuItemRecord[]>([]);
    const [activeIdState, setActiveIdState] = useState<string | null>(null);
    const [lastListHeight, setLastListHeightState] = useState<number | null>(null);

    const syncItems = useCallback(() => {
      const sorted = [...registryRef.current.values()].toSorted(compareDomOrder);
      setItems(sorted);
    }, []);

    const registerItem = useCallback(
      (record: CommandMenuItemRecord) => {
        const prev = registryRef.current.get(record.id);
        registryRef.current.set(record.id, record);
        if (!prev || prev.element !== record.element || prev.disabled !== record.disabled) {
          syncItems();
        }
      },
      [syncItems]
    );

    const unregisterItem = useCallback(
      (id: string) => {
        if (!registryRef.current.has(id)) return;
        registryRef.current.delete(id);
        syncItems();
      },
      [syncItems]
    );

    const resolvedActiveId = useMemo(() => {
      if (activeIdState !== null) {
        const matched = items.find((item) => item.id === activeIdState && !item.disabled);
        if (matched) return matched.id;
      }
      const firstEnabled = items.find((item) => !item.disabled);
      return firstEnabled ? firstEnabled.id : null;
    }, [activeIdState, items]);

    const activeIndex = useMemo(() => {
      if (resolvedActiveId === null) return -1;
      return items.findIndex((item) => item.id === resolvedActiveId);
    }, [items, resolvedActiveId]);

    const setActiveIndex = useCallback(
      (index: number) => {
        const target = items[index];
        if (!target || target.disabled) return;
        setActiveIdState(target.id);
      },
      [items]
    );

    const setLastListHeight = useCallback((height: number) => {
      if (height <= 0) return;
      setLastListHeightState((prev) => (prev === height ? prev : height));
    }, []);

    const handleNavigationKeyDown = useCallback(
      (event: KeyboardEvent<HTMLElement>) => {
        const enabledItems = items.filter((item) => !item.disabled);
        if (enabledItems.length === 0) return;

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const currentPos = enabledItems.findIndex((item) => item.id === resolvedActiveId);
          let nextPos: number;
          if (event.key === "ArrowDown") {
            if (currentPos === -1) {
              nextPos = 0;
            } else if (loop) {
              nextPos = (currentPos + 1) % enabledItems.length;
            } else {
              nextPos = Math.min(currentPos + 1, enabledItems.length - 1);
            }
          } else {
            if (currentPos === -1) {
              nextPos = enabledItems.length - 1;
            } else if (loop) {
              nextPos = (currentPos - 1 + enabledItems.length) % enabledItems.length;
            } else {
              nextPos = Math.max(currentPos - 1, 0);
            }
          }
          const nextItem = enabledItems[nextPos];
          if (nextItem) {
            setActiveIdState(nextItem.id);
            nextItem.element.scrollIntoView?.({ block: "nearest" });
          }
          return;
        }

        if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          const nextItem =
            event.key === "Home" ? enabledItems[0] : enabledItems[enabledItems.length - 1];
          if (nextItem) {
            setActiveIdState(nextItem.id);
            nextItem.element.scrollIntoView?.({ block: "nearest" });
          }
          return;
        }

        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          const activeItem = enabledItems.find((item) => item.id === resolvedActiveId);
          if (activeItem) {
            event.preventDefault();
            activeItem.onSelectRef.current?.();
          }
        }
      },
      [items, loop, resolvedActiveId]
    );

    const contextValue = useMemo(
      () => ({
        listId,
        activeId: resolvedActiveId,
        activeIndex,
        items,
        lastListHeight,
        setLastListHeight,
        setActiveIndex,
        setActiveId: setActiveIdState,
        registerItem,
        unregisterItem,
        onKeyDown: handleNavigationKeyDown,
      }),
      [
        listId,
        resolvedActiveId,
        activeIndex,
        items,
        lastListHeight,
        setLastListHeight,
        setActiveIndex,
        registerItem,
        unregisterItem,
        handleNavigationKeyDown,
      ]
    );

    return (
      <CommandMenuContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-slot="command-menu"
          className={cn(
            "flex w-full flex-col overflow-hidden rounded-pp-lg bg-container text-main",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </CommandMenuContext.Provider>
    );
  }
);

CommandMenu.displayName = "CommandMenu";

export const CommandMenuInput = forwardRef<HTMLInputElement, CommandMenuInputProps>(
  (
    {
      className,
      wrapperClassName,
      leadingIcon,
      trailing,
      placeholder,
      "aria-label": ariaLabel,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const locale = useLocale();
    const ctx = useCommandMenuContext();
    const resolvedPlaceholder = placeholder ?? locale.common.searchPlaceholder;

    return (
      <div
        data-slot="command-menu-input-wrapper"
        className={cn(
          "flex items-center gap-2 border-b border-solid border-separate-line px-3 py-1.5",
          wrapperClassName
        )}
      >
        <Input
          ref={ref}
          variant="borderless"
          size="md"
          allowClear={false}
          role={COMBOBOX_ROLE}
          aria-expanded={true}
          aria-autocomplete="list"
          aria-controls={ctx.listId}
          aria-activedescendant={ctx.activeId ?? undefined}
          aria-label={ariaLabel ?? resolvedPlaceholder}
          placeholder={resolvedPlaceholder}
          leadingIcon={
            leadingIcon ?? (
              <IconSlot name="search" size={16} className="text-assist" aria-hidden="true" />
            )
          }
          className={cn("flex-1 px-0 hover:bg-transparent", className)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (!event.defaultPrevented) {
              ctx.onKeyDown(event);
            }
          }}
          {...props}
        />
        {trailing ? (
          <div
            data-slot="command-menu-input-trailing"
            className="inline-flex shrink-0 items-center gap-1.5"
          >
            {trailing}
          </div>
        ) : null}
      </div>
    );
  }
);

CommandMenuInput.displayName = "CommandMenuInput";

export const CommandMenuFooter = forwardRef<HTMLDivElement, CommandMenuFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="command-menu-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-t border-solid border-separate-line bg-fill-normal/40 px-3 py-2 text-pp-sm text-assist",
        className
      )}
      {...props}
    />
  )
);

CommandMenuFooter.displayName = "CommandMenuFooter";
