"use client";

import { forwardRef, type ReactElement, type ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "../../lib/cn";
import { popupMotionClass } from "../../lib/popup";

export type TooltipSide = "top" | "bottom" | "left" | "right";
export type TooltipAlign = "start" | "center" | "end";

export interface TooltipProviderProps {
  /**
   * Tooltip triggers and content sharing the same hover delay group.
   * @zh 共享悬停延迟分组的提示组件子树。
   */
  children?: ReactNode;
  /**
   * Wait time in milliseconds before opening the first tooltip on hover.
   * @zh 悬停后打开首个提示气泡的延迟时间（毫秒）。
   * @default 300
   */
  delay?: number;
  /**
   * Wait time in milliseconds before closing a tooltip after leaving.
   * @zh 移出后关闭提示气泡的延迟时间（毫秒）。
   * @default 0
   */
  closeDelay?: number;
  /**
   * Window in milliseconds during which moving to an adjacent tooltip opens it instantly.
   * @zh 切换至相邻提示气泡时跳过延迟的时间窗口（毫秒）。
   * @default 400
   */
  timeout?: number;
}

export interface TooltipProps {
  /**
   * Content rendered inside the tooltip popup.
   * @zh 提示气泡内部展示的内容。
   */
  content: ReactNode;
  /**
   * Trigger element that opens the tooltip on hover or focus.
   * @zh 触发提示气泡的元素（悬停或聚焦时展示）。
   */
  children: ReactElement;
  /**
   * Optional keyboard shortcut hint rendered as keycaps next to the content.
   * @zh 可选快捷键提示，在文案右侧以紧凑键帽形式展示。
   */
  shortcut?: string | readonly string[];
  /**
   * Preferred side of the trigger to place the tooltip.
   * @zh 提示气泡相对触发器的首选弹出方向。
   * @default "top"
   */
  side?: TooltipSide;
  /**
   * Alignment of the tooltip along the trigger axis.
   * @zh 提示气泡沿触发器主轴的对齐方式。
   * @default "center"
   */
  align?: TooltipAlign;
  /**
   * Distance in pixels between the trigger and the tooltip popup.
   * @zh 提示气泡与触发器之间的间距（像素）。
   * @default 6
   */
  sideOffset?: number;
  /**
   * Controlled open state of the tooltip.
   * @zh 受控打开状态。
   */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @zh 非受控模式下的初始打开状态。
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when the tooltip open state changes.
   * @zh 提示气泡打开状态变化时触发的回调。
   */
  onOpenChange?: TooltipPrimitive.Root.Props["onOpenChange"];
  /**
   * Disables the tooltip without disabling the trigger element.
   * @zh 禁用提示气泡展示，不影响触发元素自身交互。
   * @default false
   */
  disabled?: boolean;
  /**
   * Additional CSS classes merged onto the tooltip popup element.
   * @zh 合并到提示气泡浮层元素的自定义 CSS 类名。
   */
  className?: string;
}

function TooltipProvider({ delay = 300, closeDelay = 0, timeout, children }: TooltipProviderProps) {
  return (
    <TooltipPrimitive.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

TooltipProvider.displayName = "TooltipProvider";

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      content,
      children,
      shortcut,
      side = "top",
      align = "center",
      sideOffset = 6,
      open,
      defaultOpen,
      onOpenChange,
      disabled = false,
      className,
    },
    ref
  ) => {
    const shortcutKeys =
      shortcut === undefined
        ? []
        : (typeof shortcut === "string" ? [shortcut] : shortcut).filter(Boolean);

    return (
      <TooltipPrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={disabled}
      >
        <TooltipPrimitive.Trigger render={children} />
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            className="z-(--pp-z-tooltip) outline-none"
          >
            <TooltipPrimitive.Popup
              ref={ref}
              data-slot="tooltip-popup"
              className={cn(
                popupMotionClass,
                "max-w-72 rounded-pp-sm bg-(--pp-bg-spotlight) px-2.5 py-1.5 text-pp-sm text-inverse shadow-pp-md outline-none",
                "data-instant:transition-none",
                "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:scale-100",
                className
              )}
            >
              {shortcutKeys.length > 0 ? (
                <span className="inline-flex items-center gap-2">
                  <span>{content}</span>
                  <span data-slot="tooltip-shortcut" className="inline-flex items-center gap-0.5">
                    {shortcutKeys.map((key, index) => (
                      <kbd
                        key={`${key}-${index}`}
                        className="inline-flex min-w-4 items-center justify-center rounded-pp-xs border border-solid border-current/25 bg-current/12 px-1 font-sans text-pp-body-compact leading-4 font-medium"
                      >
                        {key}
                      </kbd>
                    ))}
                  </span>
                </span>
              ) : (
                content
              )}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    );
  }
);

Tooltip.displayName = "Tooltip";

const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipPopup = TooltipPrimitive.Popup;

export { Tooltip, TooltipProvider, TooltipRoot, TooltipTrigger, TooltipPopup };
