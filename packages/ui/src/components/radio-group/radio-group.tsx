"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { AnimatePresence, motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/springs";

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-3 w-full", className)}
      {...props}
    />
  );
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  const reduceMotion = useReducedMotion() ?? false;
  const enter = reduceMotion ? { duration: 0 } : spring.fast;
  const leave = reduceMotion ? { duration: 0 } : spring.fast.exit;

  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "border-default dark:bg-fill-tertiary/30 data-checked:bg-primary data-checked:text-on-primary dark:data-checked:bg-primary data-checked:border-primary aria-invalid:aria-checked:border-primary aria-invalid:border-error focus-visible:border-focus focus-visible:ring-primary/50 aria-invalid:ring-error/20 dark:aria-invalid:ring-error/40 dark:aria-invalid:border-error/50 flex size-4 rounded-full focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-default group-has-[:focus-visible]/field-label:data-checked:border-primary group/radio-group-item peer relative aspect-square shrink-0 border outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        keepMounted
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            <AnimatePresence initial={false}>
              {state.checked && (
                // 居中位移放在非 motion 外层，避免 Motion 接管 transform 抹掉 -translate
                <span
                  key="dot"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <motion.span
                    className="bg-inverse block size-2 rounded-full"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.3, transition: leave }}
                    transition={enter}
                  />
                </span>
              )}
            </AnimatePresence>
          </span>
        )}
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
