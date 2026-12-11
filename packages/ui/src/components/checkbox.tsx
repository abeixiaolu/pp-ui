"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { spring } from "../lib/springs";

import { IconSlot } from "../config/icon-context";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  const reduceMotion = useReducedMotion() ?? false;
  const enter = reduceMotion ? { duration: 0 } : spring.fast;
  const leave = reduceMotion
    ? { duration: 0 }
    : { ...spring.fast.exit, scale: 0.6, opacity: 0 };

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "border-input dark:bg-input/30 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary data-checked:border-primary aria-invalid:aria-checked:border-primary aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 flex size-4 items-center justify-center rounded-[4px] border shadow-xs transition-shadow group-has-disabled/field:opacity-50 focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input group-has-[:focus-visible]/field-label:data-checked:border-primary peer relative shrink-0 outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current [&>svg]:size-3.5"
        render={(indicatorProps, state) => {
          const shown = state.checked || state.indeterminate;
          return (
            <span {...indicatorProps}>
              <AnimatePresence initial={false}>
                {shown && (
                  <motion.span
                    key="check"
                    className="grid place-content-center"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6, transition: leave }}
                    transition={enter}
                  >
                    <IconSlot name="check" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          );
        }}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };