"use client";

// 基于 Base UI Scroll Area：细拇指条、悬停加宽加深；触控优先设备回退原生滚动。
// 滚动条可见性由 Base UI 的 data-hovering / data-scrolling 驱动透明度过渡。

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ComponentRef,
} from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "../../lib/cn";
import { useTouchPrimary } from "../../hooks/use-touch-primary";

// 触控优先时跳过自定义滚动条，改用原生 overflow；上下文让独立 ScrollBar 也能 no-op。
const ScrollAreaContext = createContext(false);

type Orientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Classes for the inner scrolling viewport — where the scroll-fade utility goes.
   * @zh 内层滚动视口的 className，可叠加 `scroll-fade` 等工具类。
   */
  viewportClassName?: string;
  /**
   * Which axes get scrollbars.
   * @zh 需要显示滚动条的轴向。
   * @default "vertical"
   */
  orientation?: Orientation;
}

const ScrollArea = forwardRef<
  ComponentRef<typeof ScrollAreaPrimitive.Root>,
  ScrollAreaProps
>(({ className, children, viewportClassName, orientation = "vertical", ...props }, ref) => {
  const isTouch = useTouchPrimary();

  return (
    <ScrollAreaContext.Provider value={isTouch}>
      {isTouch ? (
        <div
          ref={ref}
          role="group"
          data-slot="scroll-area"
          aria-roledescription="scroll area"
          className={cn("relative overflow-hidden", className)}
          {...props}
        >
          <div
            data-slot="scroll-area-viewport"
            className={cn(
              "size-full rounded-[inherit] focus-visible:outline-offset-[-1px]",
              orientation === "vertical" && "overflow-y-auto",
              orientation === "horizontal" && "overflow-x-auto",
              orientation === "both" && "overflow-auto",
              viewportClassName
            )}
            tabIndex={0}
          >
            {children}
          </div>
        </div>
      ) : (
        <ScrollAreaPrimitive.Root
          ref={ref}
          data-slot="scroll-area"
          className={cn("relative overflow-hidden", className)}
          {...props}
        >
          <ScrollAreaPrimitive.Viewport
            data-slot="scroll-area-viewport"
            className={cn(
              "size-full rounded-[inherit] focus-visible:outline-offset-[-1px]",
              viewportClassName
            )}
          >
            {/* Content 提供固有尺寸，供 Base UI 测量横向溢出 */}
            <ScrollAreaPrimitive.Content>{children}</ScrollAreaPrimitive.Content>
          </ScrollAreaPrimitive.Viewport>
          {orientation !== "horizontal" && <ScrollBar orientation="vertical" />}
          {orientation !== "vertical" && <ScrollBar orientation="horizontal" />}
          {orientation === "both" && <ScrollAreaPrimitive.Corner />}
        </ScrollAreaPrimitive.Root>
      )}
    </ScrollAreaContext.Provider>
  );
});

ScrollArea.displayName = "ScrollArea";

const ScrollBar = forwardRef<
  ComponentRef<typeof ScrollAreaPrimitive.Scrollbar>,
  ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Scrollbar>
>(({ className, orientation = "vertical", ...props }, ref) => {
  const isTouch = useContext(ScrollAreaContext);

  if (isTouch) return null;

  return (
    <ScrollAreaPrimitive.Scrollbar
      ref={ref}
      orientation={orientation}
      data-slot="scroll-area-scrollbar"
      // Base UI 在可滚动时保持滚动条挂载；可见性由 hover/scroll 的 data 属性驱动透明度。
      // 进入 160ms、退出 120ms（退出更快）；隐藏前延迟 160ms 等拇指收窄完成。
      className={cn(
        // 10px 轨道保证命中区域；拇指默认细且低对比，悬停时加宽加深。
        "group/scrollbar absolute z-20 flex touch-none select-none",
        "opacity-0 transition-opacity duration-[120ms] ease-out delay-[160ms]",
        "data-[hovering]:duration-[160ms] data-[scrolling]:duration-[160ms]",
        "data-[hovering]:opacity-100 data-[scrolling]:opacity-100",
        "data-[hovering]:delay-0 data-[scrolling]:delay-0",
        orientation === "vertical" && "top-0 right-0 h-full w-2.5",
        orientation === "horizontal" && "bottom-0 left-0 h-2.5 w-full flex-col",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          // 表面相对叠加色阶（8 → 12 → 16%），随 --pp-overlay 适配明暗。
          "relative rounded-pp-full bg-[rgb(var(--pp-overlay)/0.08)] transition-[background-color,width,height] duration-[160ms] ease-in-out",
          "group-hover/scrollbar:bg-[rgb(var(--pp-overlay)/0.12)] active:!bg-[rgb(var(--pp-overlay)/0.16)]",
          // -translate 把拇指从容器边缘内推 2px；轨道仍贴边，边缘拖拽仍可命中。
          orientation === "vertical" &&
            "mx-auto my-1 w-1 -translate-x-0.5 h-[var(--scroll-area-thumb-height)] group-hover/scrollbar:w-1.5",
          orientation === "horizontal" &&
            "my-auto mx-1 h-1 -translate-y-0.5 w-[var(--scroll-area-thumb-width)] group-hover/scrollbar:h-1.5"
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
});

ScrollBar.displayName = "ScrollBar";

export { ScrollArea, ScrollBar };
