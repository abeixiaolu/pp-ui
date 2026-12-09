"use client";

// 开关。默认尺寸对齐设计稿「大」：轨道 44×22，滑块 18，四周留 2。
// 开启走主色，关闭走填充色；禁用分别换成主色浅底和普通填充，滑块去掉投影。

import { forwardRef } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type { SwitchRootProps } from "@base-ui/react/switch";
import { cva } from "class-variance-authority";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";

const switchVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer rounded-full outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "bg-fill-hover hover:bg-fill-active",
    "data-checked:bg-primary data-checked:hover:bg-primary-hover",
    "data-disabled:cursor-not-allowed data-disabled:bg-fill-normal data-disabled:hover:bg-fill-normal",
    "data-disabled:data-checked:bg-primary-bg data-disabled:data-checked:hover:bg-primary-bg",
    "focus-visible:ring-2 focus-visible:ring-[color:var(--pp-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-container",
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
    "transition-transform duration-100 ease-pp-standard",
    "data-disabled:shadow-none",
  ],
  {
    variants: {
      size: {
        md: "top-0.5 left-0.5 size-[18px] data-checked:translate-x-[22px]",
        sm: "top-[1.5px] left-[1.5px] size-[13px] data-checked:translate-x-4",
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
