"use client";

import { useEffect, useState } from "react";
import type { FluidHoverItemRect } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";

export interface FluidHoverHighlightProps {
  /** 当前高亮条目索引 */
  activeIndex: number | null;
  /** 条目布局矩形列表 */
  itemRects: readonly (FluidHoverItemRect | undefined)[];
  /** 条目是否已完成测量 */
  isMeasured?: boolean;
  /** 指针进入会话计数，变化时原地淡入而非从上次位置飞入 */
  session?: number;
  /** 额外样式类 */
  className?: string;
}

export function FluidHoverHighlight({
  activeIndex,
  itemRects,
  isMeasured = true,
  session = 0,
  className,
}: FluidHoverHighlightProps) {
  const activeRect = isMeasured && activeIndex !== null ? (itemRects[activeIndex] ?? null) : null;
  const isVisible = activeRect !== null;

  const [lastRect, setLastRect] = useState<FluidHoverItemRect | null>(null);
  if (activeRect && activeRect !== lastRect) {
    setLastRect(activeRect);
  }

  const [glidingSession, setGlidingSession] = useState<number | null>(null);
  const canGlide = isVisible && glidingSession === session;

  useEffect(() => {
    if (!isVisible) return;
    const rafId = requestAnimationFrame(() => {
      setGlidingSession(session);
    });
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, session]);

  const displayRect = activeRect ?? lastRect;
  if (!displayRect) return null;

  return (
    <span
      aria-hidden="true"
      data-slot="fluid-hover-highlight"
      data-state={isVisible ? "visible" : "hidden"}
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-0 rounded-pp-xs bg-fill-hover",
        canGlide ? "transition-[transform,width,height,opacity]" : "transition-opacity",
        "duration-(--pp-duration-enter-fast,120ms) ease-(--pp-ease-spring-fast,cubic-bezier(0.2,0,0,1))",
        "motion-reduce:transition-opacity",
        isVisible ? "opacity-100 starting:opacity-0" : "opacity-0",
        className
      )}
      style={{
        transform: `translate3d(${displayRect.left}px, ${displayRect.top}px, 0)`,
        width: `${displayRect.width}px`,
        height: `${displayRect.height}px`,
      }}
    />
  );
}
