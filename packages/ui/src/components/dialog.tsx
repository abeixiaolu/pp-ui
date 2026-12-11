"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { spring, exitFallbackMs } from "../lib/springs";
import { usePopupExit } from "../hooks/use-popup-exit";

import { Button } from "./button";
import { IconSlot } from "../config/icon-context";

type DialogActions = DialogPrimitive.Root.Actions;

const DialogExitContext = React.createContext<{
  open: boolean;
  actionsRef: React.RefObject<DialogActions | null>;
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

function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...rest
}: DialogPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean, eventDetails: DialogPrimitive.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [openProp, onOpenChange]
  );
  const { actionsRef, rootOpen, onOpenChange: handleOpenChange } = usePopupExit<
    DialogActions,
    DialogPrimitive.Root.ChangeEventDetails
  >(open, setOpen, actionsRefProp);
  const exit = React.useMemo(() => ({ open, actionsRef }), [open]);

  return (
    <DialogExitContext.Provider value={exit}>
      <DialogPrimitive.Root
        data-slot="dialog"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      />
    </DialogExitContext.Provider>
  );
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      {...props}
      render={(backdropProps, state) => {
        const exiting = state.transitionStatus === "ending";
        const { ref: backdropRef, ...backdropRest } =
          backdropProps as React.HTMLAttributes<HTMLDivElement> & {
            ref?: React.Ref<HTMLDivElement>;
          };
        const rest = omitMotionProps(backdropRest);
        return (
          <motion.div
            {...rest}
            ref={backdropRef}
            className={cn(
              "bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50",
              exiting && "pointer-events-none",
              className
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: exiting ? 0 : 1 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : exiting
                  ? spring.slow.exit
                  : spring.slow
            }
          />
        );
      }}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
}) {
  const exit = React.useContext(DialogExitContext);
  const exitOpen = exit?.open ?? true;
  const exitActionsRef = exit?.actionsRef;
  const reduceMotion = useReducedMotion() ?? false;

  React.useEffect(() => {
    if (exitOpen) return;
    const id = setTimeout(
      () => exitActionsRef?.current?.unmount(),
      exitFallbackMs(spring.slow)
    );
    return () => clearTimeout(id);
  }, [exitOpen, exitActionsRef]);

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        {...props}
        render={(popupProps, state) => {
          const exiting = state.transitionStatus === "ending" || !exitOpen;
          const { style: baseStyle, ref: popupRef, ...baseProps } =
            popupProps as React.HTMLAttributes<HTMLDivElement> & {
              ref?: React.Ref<HTMLDivElement>;
            };
          const rest = omitMotionProps(baseProps);
          const scale = reduceMotion ? 1 : exiting ? 0.97 : 1;
          return (
            <motion.div
              {...rest}
              ref={popupRef}
              className={cn(
                "bg-popover text-popover-foreground ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-6 rounded-xl p-6 text-sm ring-1 sm:max-w-md fixed top-1/2 left-1/2 z-50 w-full outline-none",
                className
              )}
              style={baseStyle as React.CSSProperties | undefined}
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97, x: "-50%", y: "-50%" }}
              animate={{
                opacity: exiting ? 0 : 1,
                scale,
                x: "-50%",
                y: "-50%",
              }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : exiting
                    ? spring.slow.exit
                    : spring.slow
              }
              onAnimationComplete={() => {
                if (exiting) exitActionsRef?.current?.unmount();
              }}
            >
              {children}
              {showCloseButton && (
                <DialogPrimitive.Close
                  data-slot="dialog-close"
                  render={<Button variant="ghost" className="absolute top-4 right-4" size="sm" />}
                >
                  <IconSlot name="close" />
                  <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
              )}
            </motion.div>
          );
        }}
      />
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cn("gap-2 flex flex-col", className)} {...props} />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean;
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("gap-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>Close</DialogPrimitive.Close>
      )}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("leading-none font-medium", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3",
        className
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
