"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { mergeRefs } from "../../lib/merge-refs";
import { spring } from "../../lib/springs";
import { useConfig } from "../config-provider";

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

const Switch = React.forwardRef<
  HTMLElement,
  SwitchPrimitive.Root.Props & {
    size?: "sm" | "default";
  }
>(function Switch({ className, size: sizeProp, disabled: disabledProp, ...props }, ref) {
  const { size: configSize, disabled: configDisabled } = useConfig();
  const size: "sm" | "default" = sizeProp ?? (configSize === "sm" ? "sm" : "default");
  const disabled = disabledProp ?? configDisabled;
  const trackRef = React.useRef<HTMLElement>(null);
  const thumbRef = React.useRef<HTMLSpanElement>(null);
  const [travel, setTravel] = React.useState(0);
  const [motionEnabled, setMotionEnabled] = React.useState(false);
  const reduceMotion = useReducedMotion() ?? false;

  React.useLayoutEffect(() => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    const measure = () => {
      // clientWidth 已扣除 border，轨道无水平 padding
      setTravel(Math.max(0, track.clientWidth - thumb.offsetWidth));
    };

    measure();
    // jsdom 等环境可能没有 ResizeObserver，仅做一次性测量。
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(thumb);
    return () => ro.disconnect();
  }, [size]);

  React.useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setMotionEnabled(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const xTransition = reduceMotion || !motionEnabled ? { duration: 0 } : spring.moderate;

  return (
    <SwitchPrimitive.Root
      ref={mergeRefs(trackRef, ref)}
      data-slot="switch"
      data-size={size}
      disabled={disabled}
      className={cn(
        "data-checked:bg-primary data-unchecked:bg-fill-tertiary focus-visible:border-focus focus-visible:ring-primary/50 aria-invalid:ring-error/20 dark:aria-invalid:ring-error/40 aria-invalid:border-error dark:aria-invalid:border-error/50 dark:data-unchecked:bg-fill-tertiary/80 shrink-0 rounded-full border border-transparent shadow-sm focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:border-transparent data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        render={(thumbProps, state) => {
          const { ref: thumbPropsRef, ...thumbRest } =
            thumbProps as React.HTMLAttributes<HTMLSpanElement> & {
              ref?: React.Ref<HTMLSpanElement>;
            };
          const rest = omitMotionProps(thumbRest);
          return (
            <motion.span
              {...rest}
              ref={mergeRefs(thumbPropsRef, thumbRef)}
              className={cn(
                rest.className,
                "bg-container dark:data-unchecked:bg-strong dark:data-checked:bg-inverse rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 pointer-events-none block ring-0 will-change-transform"
              )}
              initial={false}
              animate={{ x: state.checked ? travel : 0 }}
              transition={{ x: xTransition }}
            />
          );
        }}
      />
    </SwitchPrimitive.Root>
  );
});
Switch.displayName = "Switch";

export { Switch };
