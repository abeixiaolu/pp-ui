"use client";

import { forwardRef } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type { SwitchRootProps } from "@base-ui/react/switch";
import { cva } from "class-variance-authority";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";

const switchVariants = cva(
  [
    "group relative inline-flex shrink-0 cursor-pointer rounded-full outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "bg-fill-hover hover:bg-fill-active",
    "data-checked:bg-primary data-checked:hover:bg-primary-hover",
    "data-disabled:cursor-not-allowed data-disabled:bg-fill-normal data-disabled:hover:bg-fill-normal",
    "data-disabled:data-checked:bg-primary-bg data-disabled:data-checked:hover:bg-primary-bg",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  {
    variants: {
      size: {
        md: "h-[22px] w-11",
        sm: "h-4 w-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const thumbVariants = cva(
  [
    "absolute rounded-full bg-container shadow-pp-sm",
    "transition-[transform,translate,width] duration-(--pp-duration-enter-normal,160ms) ease-(--pp-ease-spring-moderate,cubic-bezier(0.23,1,0.32,1))",
    "motion-reduce:transition-none",
    "data-disabled:shadow-none",
  ],
  {
    variants: {
      size: {
        md: [
          "top-0.5 left-0.5 size-[18px] data-checked:translate-x-[22px]",
          "motion-safe:not-data-disabled:group-hover:w-[20px] motion-safe:not-data-disabled:data-checked:group-hover:translate-x-[20px]",
          "motion-safe:not-data-disabled:group-active:w-[22px] motion-safe:not-data-disabled:data-checked:group-active:translate-x-[18px]",
        ],
        sm: [
          "top-[1.5px] left-[1.5px] size-[13px] data-checked:translate-x-4",
          "motion-safe:not-data-disabled:group-hover:w-[14.5px] motion-safe:not-data-disabled:data-checked:group-hover:translate-x-[14.5px]",
          "motion-safe:not-data-disabled:group-active:w-[16px] motion-safe:not-data-disabled:data-checked:group-active:translate-x-[13px]",
        ],
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export type SwitchSize = "md" | "sm";

export interface SwitchProps extends Omit<SwitchRootProps, "className"> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到开关根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Track size. Follows `ConfigProvider` density when omitted.
   * @zh 开关尺寸；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: SwitchSize;
}

const Switch = forwardRef<HTMLElement, SwitchProps>(
  ({ className, size, disabled, ...rest }, ref) => {
    const density = useDensity();
    const resolvedSize: SwitchSize = size ?? (density === "compact" ? "sm" : "md");

    return (
      <SwitchPrimitive.Root
        ref={ref}
        disabled={disabled}
        data-size={resolvedSize}
        className={cn(switchVariants({ size: resolvedSize }), className)}
        {...rest}
      >
        <SwitchPrimitive.Thumb className={thumbVariants({ size: resolvedSize })} />
      </SwitchPrimitive.Root>
    );
  }
);

Switch.displayName = "Switch";

export { Switch, switchVariants };
