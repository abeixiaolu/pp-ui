"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

const iconSwapSlotVariants = cva(
  [
    "col-start-1 row-start-1 inline-flex items-center justify-center",
    "transition-[opacity,transform,scale,filter] ease-pp-standard",
    "motion-reduce:scale-100 motion-reduce:blur-none",
  ],
  {
    variants: {
      visible: {
        true: "opacity-100 scale-100 blur-none duration-(--pp-duration-enter-fast,120ms)",
        false:
          "pointer-events-none opacity-0 scale-75 blur-[4px] duration-(--pp-duration-exit-fast,80ms)",
      },
    },
    defaultVariants: {
      visible: false,
    },
  }
);

export interface IconSwapProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Whether the target (`to`) icon is currently shown instead of the initial (`from`) icon.
   * @zh 是否处于切换态；为 `true` 时显示 `to` 图标，否则显示 `from` 图标。
   */
  swapped: boolean;
  /**
   * Icon node shown in the default (`swapped = false`) state.
   * @zh 默认态（`swapped = false`）展示的图标节点。
   */
  from: ReactNode;
  /**
   * Icon node shown in the swapped (`swapped = true`) state.
   * @zh 切换态（`swapped = true`）展示的图标节点。
   */
  to: ReactNode;
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到根元素的自定义 CSS 类名。
   */
  className?: string;
}

const IconSwap = forwardRef<HTMLSpanElement, IconSwapProps>(
  ({ swapped, from, to, className, ...rest }, ref) => (
    <span
      ref={ref}
      data-swapped={swapped ? "" : undefined}
      className={cn("inline-grid place-items-center", className)}
      {...rest}
    >
      <span
        data-slot="from"
        aria-hidden={swapped ? true : undefined}
        className={iconSwapSlotVariants({ visible: !swapped })}
      >
        {from}
      </span>
      <span
        data-slot="to"
        aria-hidden={!swapped ? true : undefined}
        className={iconSwapSlotVariants({ visible: swapped })}
      >
        {to}
      </span>
    </span>
  )
);

IconSwap.displayName = "IconSwap";

export { IconSwap };
