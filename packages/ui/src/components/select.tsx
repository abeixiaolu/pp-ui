"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/merge-refs";
import { spring, exitFallbackMs } from "../lib/springs";
import { isDisabledRow, popupMotionClass } from "../lib/popup";
import { usePopupExit } from "../hooks/use-popup-exit";
import { useFluidHover } from "../hooks/use-fluid-hover";
import { useFluidHoverKeyboard } from "../hooks/use-fluid-hover-keyboard";
import {
  FluidHoverListProvider,
  useFluidHoverListItem,
} from "../hooks/use-fluid-hover-list-context";
import { FluidHoverHighlight } from "./fluid-hover-highlight";

import { IconSlot } from "../config/icon-context";

type SelectActions = SelectPrimitive.Root.Actions;

const SelectExitContext = React.createContext<{
  open: boolean;
  actionsRef: React.RefObject<SelectActions | null>;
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

function Select<Value, Multiple extends boolean | undefined = false>({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...rest
}: SelectPrimitive.Root.Props<Value, Multiple>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean, eventDetails: SelectPrimitive.Root.OpenChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [openProp, onOpenChange]
  );
  const {
    actionsRef,
    rootOpen,
    onOpenChange: handleOpenChange,
  } = usePopupExit<SelectActions, SelectPrimitive.Root.OpenChangeEventDetails>(
    open,
    setOpen,
    actionsRefProp
  );
  const exit = React.useMemo(() => ({ open, actionsRef }), [open]);

  return (
    <SelectExitContext.Provider value={exit}>
      <SelectPrimitive.Root
        data-slot="select"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      />
    </SelectExitContext.Provider>
  );
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  );
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default";
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "border-input data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 gap-1.5 rounded-md border bg-transparent py-2 pr-2 pl-2.5 text-sm shadow-xs transition-[color,box-shadow] focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-control-md data-[size=sm]:h-control-sm *:data-[slot=select-value]:flex *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*='size-'])]:size-4 flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <IconSlot
            name="chevron-down"
            className="text-muted-foreground size-4 pointer-events-none"
          />
        }
      />
    </SelectPrimitive.Trigger>
  );
}

const selectPopupClass =
  "bg-popover text-popover-foreground ring-foreground/10 min-w-36 rounded-md shadow-md ring-1 relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-separator]:bg-foreground/5 **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground! relative isolate z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-x-hidden overflow-y-auto";

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  const exit = React.useContext(SelectExitContext);
  const exitOpen = exit?.open ?? true;
  const exitActionsRef = exit?.actionsRef;
  const reduceMotion = useReducedMotion() ?? false;
  const listRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, { isItemDisabled: isDisabledRow, gapClick: true });
  const { handlers, registerItem, remeasure } = hover;
  const keyboardRef = useFluidHoverKeyboard(hover.setActiveIndex);

  React.useEffect(() => {
    if (!exitOpen) return;
    remeasure();
  }, [exitOpen, remeasure]);

  React.useEffect(() => {
    if (exitOpen) return;
    const id = setTimeout(() => exitActionsRef?.current?.unmount(), exitFallbackMs(spring.fast));
    return () => clearTimeout(id);
  }, [exitOpen, exitActionsRef]);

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
          render={(popupProps, state) => {
            const ending = state.transitionStatus === "ending" || !exitOpen;
            const openOrNotEnding = !ending;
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
                  openOrNotEnding
                    ? { opacity: 1, y: 0, scaleY: 1 }
                    : { opacity: 0, y: enterY, scaleY }
                }
                transition={
                  reduceMotion ? { duration: 0 } : exitOpen ? spring.fast : spring.fast.exit
                }
                onAnimationComplete={() => {
                  if (!exitOpen) exitActionsRef?.current?.unmount();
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

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

function SelectItem({ className, children, ref, ...props }: SelectPrimitive.Item.Props) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <SelectPrimitive.Item
      ref={mergeRefs(itemRef, ref)}
      data-slot="select-item"
      data-fluid-hover-index={index}
      className={cn(
        "gap-2 rounded-md in-data-[slot=select-group]:rounded-[max(0px,calc(var(--radius-md)-4px))] py-1.5 pr-8 pl-2 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative z-10 flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 gap-2 shrink-0 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <IconSlot name="check" className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("bg-border -mx-1 my-1 h-px pointer-events-none", className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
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

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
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
};
