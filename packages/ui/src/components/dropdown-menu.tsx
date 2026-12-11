"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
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

type MenuActions = MenuPrimitive.Root.Actions;

const DropdownMenuExitContext = React.createContext<{
  open: boolean;
  actionsRef: React.RefObject<MenuActions | null>;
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

function useDropdownMenuExit(
  openProp: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange: MenuPrimitive.Root.Props["onOpenChange"],
  actionsRefProp: MenuPrimitive.Root.Props["actionsRef"]
) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean, eventDetails: MenuPrimitive.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [openProp, onOpenChange]
  );
  return {
    ...usePopupExit<MenuActions, MenuPrimitive.Root.ChangeEventDetails>(
      open,
      setOpen,
      actionsRefProp
    ),
    open,
  };
}

function DropdownMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...rest
}: MenuPrimitive.Root.Props) {
  const {
    actionsRef,
    rootOpen,
    onOpenChange: handleOpenChange,
    open,
  } = useDropdownMenuExit(openProp, defaultOpen, onOpenChange, actionsRefProp);
  const exit = React.useMemo(() => ({ open, actionsRef }), [open]);

  return (
    <DropdownMenuExitContext.Provider value={exit}>
      <MenuPrimitive.Root
        data-slot="dropdown-menu"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      />
    </DropdownMenuExitContext.Provider>
  );
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />;
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

const dropdownMenuPopupClass =
  "ring-foreground/10 bg-popover text-popover-foreground min-w-32 rounded-md p-1 shadow-md ring-1 relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground! z-50 max-h-(--available-height) w-(--anchor-width) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden";

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  children,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  const exit = React.useContext(DropdownMenuExitContext);
  const exitOpen = exit?.open ?? true;
  const exitActionsRef = exit?.actionsRef;
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(containerRef, { isItemDisabled: isDisabledRow, gapClick: true });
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
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          {...props}
          render={(popupProps, state) => {
            const ending = state.transitionStatus === "ending" || !exitOpen;
            const openOrNotEnding = !ending;
            const {
              style: baseStyle,
              ref: popupRef,
              onClick: popupOnClick,
              onMouseEnter: popupOnMouseEnter,
              onMouseMove: popupOnMouseMove,
              onMouseLeave: popupOnMouseLeave,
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
                ref={mergeRefs(popupRef, containerRef, keyboardRef)}
                className={cn(dropdownMenuPopupClass, popupMotionClass, className)}
                style={baseStyle as React.CSSProperties | undefined}
                onMouseEnter={(e) => {
                  popupOnMouseEnter?.(e);
                  handlers.onMouseEnter();
                }}
                onMouseMove={(e) => {
                  popupOnMouseMove?.(e);
                  handlers.onMouseMove(e);
                }}
                onMouseLeave={(e) => {
                  popupOnMouseLeave?.(e);
                  handlers.onMouseLeave();
                }}
                onClick={(e) => {
                  popupOnClick?.(e);
                  handlers.onClick(e);
                }}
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
                <FluidHoverHighlight
                  hover={hover}
                  hidden={!exitOpen}
                  className="rounded-[max(0px,calc(var(--radius-md)-4px))] z-0"
                />
                <FluidHoverListProvider registerItem={registerItem}>
                  {children}
                </FluidHoverListProvider>
              </motion.div>
            );
          }}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "text-muted-foreground px-2 py-1.5 text-xs font-medium data-inset:pl-8",
        className
      )}
      {...props}
    />
  );
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ref,
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <MenuPrimitive.Item
      ref={mergeRefs(itemRef, ref)}
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      data-fluid-hover-index={index}
      className={cn(
        "focus-visible:ring-ring/50 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus-visible:bg-destructive/10 dark:data-[variant=destructive]:focus-visible:bg-destructive/20 data-[variant=destructive]:focus-visible:text-destructive data-[variant=destructive]:*:[svg]:text-destructive gap-2 rounded-[max(0px,calc(var(--radius-md)-4px))] px-2 py-1.5 text-sm data-inset:pl-8 [&_svg:not([class*='size-'])]:size-4 group/dropdown-menu-item relative z-10 flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  );
}

function DropdownMenuSub({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...rest
}: MenuPrimitive.SubmenuRoot.Props) {
  const {
    actionsRef,
    rootOpen,
    onOpenChange: handleOpenChange,
    open,
  } = useDropdownMenuExit(openProp, defaultOpen, onOpenChange, actionsRefProp);
  const exit = React.useMemo(() => ({ open, actionsRef }), [open]);

  return (
    <DropdownMenuExitContext.Provider value={exit}>
      <MenuPrimitive.SubmenuRoot
        data-slot="dropdown-menu-sub"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      />
    </DropdownMenuExitContext.Provider>
  );
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ref,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <MenuPrimitive.SubmenuTrigger
      ref={mergeRefs(itemRef, ref)}
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      data-fluid-hover-index={index}
      className={cn(
        "data-open:bg-accent data-open:text-accent-foreground gap-2 rounded-[max(0px,calc(var(--radius-md)-4px))] px-2 py-1.5 text-sm data-inset:pl-8 [&_svg:not([class*='size-'])]:size-4 relative z-10 flex cursor-default items-center outline-hidden select-none data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {children}
      <IconSlot name="chevron-right" className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn("min-w-[96px] shadow-lg w-auto", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ref,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <MenuPrimitive.CheckboxItem
      ref={mergeRefs(itemRef, ref)}
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      data-fluid-hover-index={index}
      className={cn(
        "gap-2 rounded-[max(0px,calc(var(--radius-md)-4px))] py-1.5 pr-8 pl-2 text-sm data-inset:pl-8 [&_svg:not([class*='size-'])]:size-4 relative z-10 flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="absolute right-2 flex items-center justify-center pointer-events-none"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <IconSlot name="check" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ref,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean;
}) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const index = useFluidHoverListItem(itemRef);
  return (
    <MenuPrimitive.RadioItem
      ref={mergeRefs(itemRef, ref)}
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      data-fluid-hover-index={index}
      className={cn(
        "gap-2 rounded-[max(0px,calc(var(--radius-md)-4px))] py-1.5 pr-8 pl-2 text-sm data-inset:pl-8 [&_svg:not([class*='size-'])]:size-4 relative z-10 flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      <span
        className="absolute right-2 flex items-center justify-center pointer-events-none"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <IconSlot name="check" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
