"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";

import { cn } from "../../lib/cn";

export interface DatePopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 浮层锚点元素（输入框外壳）。 */
  anchor?: React.RefObject<HTMLElement | null> | HTMLElement | null;
  portalContainer?: HTMLElement | null;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
  className?: string;
  /** 透传给 Base UI `Popover.Popup` 的额外属性。 */
  popupProps?: Record<string, unknown>;
  children: React.ReactNode;
}

/**
 * 日期组件的浮层底座：直接组合 Base UI 的
 * `Popover.Root + Popover.Portal + Popover.Positioner + Popover.Popup`，
 * 以获得受控开合、碰撞翻转与自定义挂载容器的完整控制权。
 */
export function DatePopover({
  open,
  onOpenChange,
  anchor,
  portalContainer,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  className,
  popupProps,
  children,
}: DatePopoverProps) {
  const extraPopupProps = (popupProps ?? {}) as unknown as React.ComponentProps<
    typeof PopoverPrimitive.Popup
  >;

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => onOpenChange(next)}
      data-slot="date-picker-root"
    >
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Positioner
          anchor={anchor ?? undefined}
          align={align}
          side={side}
          sideOffset={sideOffset}
          className="isolate z-50"
        >
          <PopoverPrimitive.Popup
            data-slot="date-picker-content"
            initialFocus={false}
            finalFocus={false}
            className={cn(
              "ui-popover-motion z-50 w-auto rounded-popup bg-elevated p-0 text-default shadow-popover ring-1 ring-divider outline-hidden",
              className
            )}
            {...extraPopupProps}
          >
            {children}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
