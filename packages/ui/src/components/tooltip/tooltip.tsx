"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { usePopupContainer } from "../../hooks/use-popup-container";
import { spring, exitFallbackMs } from "../../lib/springs";
import { popupMotionClass } from "../../lib/popup";
import { usePopupExit } from "../../hooks/use-popup-exit";

type TooltipActions = TooltipPrimitive.Root.Actions;

const TooltipExitContext = React.createContext<{
  open: boolean;
  actionsRef: React.RefObject<TooltipActions | null>;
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

function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...rest
}: TooltipPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean, eventDetails: TooltipPrimitive.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [openProp, onOpenChange]
  );
  const {
    actionsRef,
    rootOpen,
    onOpenChange: handleOpenChange,
  } = usePopupExit<TooltipActions, TooltipPrimitive.Root.ChangeEventDetails>(
    open,
    setOpen,
    actionsRefProp
  );
  const exit = React.useMemo(() => ({ open, actionsRef }), [open]);

  return (
    <TooltipExitContext.Provider value={exit}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      />
    </TooltipExitContext.Provider>
  );
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  const exit = React.useContext(TooltipExitContext);
  const exitOpen = exit?.open ?? true;
  const exitActionsRef = exit?.actionsRef;
  const reduceMotion = useReducedMotion() ?? false;
  const popupContainer = usePopupContainer();

  React.useEffect(() => {
    if (exitOpen) return;
    const id = setTimeout(() => exitActionsRef?.current?.unmount(), exitFallbackMs(spring.fast));
    return () => clearTimeout(id);
  }, [exitOpen, exitActionsRef]);

  return (
    <TooltipPrimitive.Portal container={popupContainer}>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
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
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm z-50 w-fit max-w-xs bg-spotlight text-inverse",
                  popupMotionClass,
                  className
                )}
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
                <TooltipPrimitive.Arrow className="size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-xs data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 z-50 bg-spotlight fill-spotlight data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" />
              </motion.div>
            );
          }}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
