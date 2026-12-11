"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { spring, exitFallbackMs } from "../lib/springs";
import { mergeRefs } from "../lib/merge-refs";
import { isDisabledRow, popupMotionClass } from "../lib/popup";
import { usePopupExit } from "../hooks/use-popup-exit";
import { useFluidHover } from "../hooks/use-fluid-hover";
import { useFluidHoverKeyboard } from "../hooks/use-fluid-hover-keyboard";
import {
  FluidHoverListProvider,
  useFluidHoverListItem,
} from "../hooks/use-fluid-hover-list-context";
import { FluidHoverHighlight } from "./fluid-hover-highlight";

import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";
import { IconSlot } from "../config/icon-context";

type ComboboxActions = ComboboxPrimitive.Root.Actions;

const ComboboxExitContext = React.createContext<{
  open: boolean;
  actionsRef: React.RefObject<ComboboxActions | null>;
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

function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...rest
}: ComboboxPrimitive.Root.Props<Value, Multiple, Item>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean, eventDetails: ComboboxPrimitive.Root.OpenChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [openProp, onOpenChange]
  );
  const {
    actionsRef,
    rootOpen,
    onOpenChange: handleOpenChange,
  } = usePopupExit<ComboboxActions, ComboboxPrimitive.Root.OpenChangeEventDetails>(
    open,
    setOpen,
    actionsRefProp
  );
  const exit = React.useMemo(() => ({ open, actionsRef }), [open]);

  return (
    <ComboboxExitContext.Provider value={exit}>
      <ComboboxPrimitive.Root
        data-slot="combobox"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      />
    </ComboboxExitContext.Provider>
  );
}

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({ className, children, ...props }: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <IconSlot name="chevron-down" className="text-muted-foreground size-4 pointer-events-none" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn("", className)}
      {...props}
    >
      <IconSlot name="close" className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean;
  showClear?: boolean;
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

const comboboxPopupClass =
  "bg-popover text-popover-foreground ring-foreground/10 *:data-[slot=input-group]:rounded-[max(0px,calc(var(--radius-md)-4px))] *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:border-input/30 max-h-72 min-w-36 overflow-hidden rounded-md shadow-md ring-1 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:shadow-none relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground! group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] data-[chips=true]:min-w-(--anchor-width)";

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  children,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  const exit = React.useContext(ComboboxExitContext);
  const exitOpen = exit?.open ?? true;
  const exitActionsRef = exit?.actionsRef;
  const reduceMotion = useReducedMotion() ?? false;

  React.useEffect(() => {
    if (exitOpen) return;
    const id = setTimeout(() => exitActionsRef?.current?.unmount(), exitFallbackMs(spring.fast));
    return () => clearTimeout(id);
  }, [exitOpen, exitActionsRef]);

  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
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
                className={cn(comboboxPopupClass, popupMotionClass, className)}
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
                {children}
              </motion.div>
            );
          }}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ref, ...props }: ComboboxPrimitive.List.Props) {
  const exitOpen = React.useContext(ComboboxExitContext)?.open ?? true;
  // 列表自身是滚动容器，高亮放在其内部才会随内容滚动
  const listRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, { isItemDisabled: isDisabledRow, gapClick: true });
  const { handlers, registerItem, remeasure } = hover;
  const keyboardRef = useFluidHoverKeyboard(hover.setActiveIndex);

  React.useEffect(() => {
    if (!exitOpen) return;
    remeasure();
  }, [exitOpen, remeasure]);

  return (
    <ComboboxPrimitive.List
      ref={mergeRefs(listRef, keyboardRef, ref)}
      data-slot="combobox-list"
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto p-1 data-empty:p-0 overflow-y-auto overscroll-contain relative",
        className
      )}
      onMouseEnter={handlers.onMouseEnter}
      onMouseMove={handlers.onMouseMove}
      onMouseLeave={handlers.onMouseLeave}
      onClick={handlers.onClick}
      {...props}
      render={({ children, ...listProps }) => (
        <div {...listProps}>
          <FluidHoverHighlight
            hover={hover}
            hidden={!exitOpen}
            className="rounded-[max(0px,calc(var(--radius-md)-4px))] z-0"
          />
          <FluidHoverListProvider registerItem={registerItem}>{children}</FluidHoverListProvider>
        </div>
      )}
    />
  );
}

function ComboboxItem({ className, children, ref, ...props }: ComboboxPrimitive.Item.Props) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <ComboboxPrimitive.Item
      ref={mergeRefs(itemRef, ref)}
      data-slot="combobox-item"
      data-fluid-hover-index={index}
      className={cn(
        "gap-2 rounded-[max(0px,calc(var(--radius-md)-4px))] py-1.5 pr-8 pl-2 text-sm [&_svg:not([class*='size-'])]:size-4 relative z-10 flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <IconSlot name="check" className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group data-slot="combobox-group" className={cn("", className)} {...props} />
  );
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />;
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "text-muted-foreground hidden w-full justify-center py-2 text-center text-sm group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({ className, ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> & ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "dark:bg-input/30 border-input focus-within:border-ring focus-within:ring-ring/50 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 has-aria-invalid:border-destructive dark:has-aria-invalid:border-destructive/50 flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border bg-transparent bg-clip-padding px-2.5 py-1.5 text-sm shadow-xs transition-[color,box-shadow] focus-within:ring-3 has-aria-invalid:ring-3 has-data-[slot=combobox-chip]:px-1.5",
        className
      )}
      {...props}
    />
  );
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean;
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "bg-muted text-foreground flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-sm px-1.5 text-xs font-medium whitespace-nowrap has-data-[slot=combobox-chip-remove]:pr-0 has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="sm" />}
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
        >
          <IconSlot name="close" className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({ className, ...props }: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
