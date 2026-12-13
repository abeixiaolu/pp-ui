"use client";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Transition,
} from "motion/react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { spring } from "../lib/springs";
import type { ItemRect, UseFluidHoverReturn } from "../hooks/use-fluid-hover";

/** 高亮从 hook 读取的字段：激活下标、测量矩形、是否就绪、指针会话。 */
export type FluidHoverSource = Pick<
  UseFluidHoverReturn,
  "activeIndex" | "itemRects" | "isMeasured" | "session"
>;

interface HighlightFromHook {
  /** hook 返回值。在 `isMeasured` 后落到 `itemRects[activeIndex]`，并按 session 重 key。 */
  hover: FluidHoverSource;
  /** 保留列表状态但不显示（关闭的浮层）。会播退出淡出。 */
  hidden?: boolean;
  rect?: never;
  session?: never;
}

interface HighlightFromRect {
  /** 自行解析矩形的列表（如侧栏统一作用域）：容器坐标系下的目标矩形；`null` 隐藏。 */
  rect: ItemRect | null;
  /** 来自 `useFluidHover` 的 session，指针进入时递增以重新淡入。 */
  session: number;
  hover?: never;
  hidden?: never;
}

export type FluidHoverHighlightProps = (HighlightFromHook | HighlightFromRect) & {
  /** 新 session 淡入起点。默认即目标矩形——从指针下的项出现，不从选中项滑出。 */
  from?: ItemRect | null;
  /** `false` 时新 session 直接不透明出现（如日历区间起点）。 */
  fadeIn?: boolean;
  /** 圆角、层级等。合并到 `absolute … pointer-events-none`。 */
  className?: string;
  /** 位移动画。默认 `spring.fast`；传 `false` 则瞬时对齐（仅重排导致行位移时）。 */
  transition?: Transition | false;
  /** 每帧回调：当前位置与透明度。 */
  onFrame?: (box: { y: number; height: number; opacity: number }) => void;
  /** 随填充一起移动的子节点。 */
  children?: ReactNode;
};

const fade: Transition = { duration: spring.fast.duration };
const snap: Transition = { duration: 0 };

/** 将测量矩形转为动画目标：位置走 transform，尺寸走 layout。 */
export function toTarget(rect: ItemRect) {
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
}

/**
 * 解析位移动画。减弱动效时保留透明度淡入淡出、去掉位移。
 */
export function resolveHighlightTransition(
  transition: Transition | false | undefined,
  reduceMotion: boolean
): Transition {
  const positional =
    transition === false || reduceMotion ? snap : (transition ?? spring.fast);
  return { ...positional, opacity: fade };
}

/** 从 props 解析出目标矩形与 session。 */
export function resolveHighlightSource(
  props: FluidHoverHighlightProps
): { rect: ItemRect | null; session: number } {
  if (props.hover) {
    const { activeIndex, itemRects, isMeasured, session } = props.hover;
    const rect =
      !props.hidden && isMeasured && activeIndex !== null
        ? (itemRects[activeIndex] ?? null)
        : null;
    return { rect, session };
  }
  return { rect: props.rect, session: props.session };
}

export function FluidHoverHighlight(props: FluidHoverHighlightProps) {
  const { from, fadeIn = true, className, transition, onFrame, children } = props;
  const { rect, session } = resolveHighlightSource(props);
  // 直接读 OS 媒体查询，安装后的组件在无 MotionConfig 包裹时也能降级。
  const reduceMotion = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {rect && (
        <motion.div
          key={session}
          data-slot="fluid-hover-highlight"
          className={cn(
            "pointer-events-none absolute left-0 top-0 bg-fill-secondary",
            className
          )}
          initial={{ opacity: fadeIn ? 0 : 1, ...toTarget(from ?? rect) }}
          animate={{ opacity: 1, ...toTarget(rect) }}
          exit={{ opacity: 0, transition: spring.fast.exit }}
          transition={resolveHighlightTransition(transition, reduceMotion)}
          onUpdate={
            onFrame
              ? (latest) => {
                  const n = (v: unknown, d: number) => (typeof v === "number" ? v : d);
                  onFrame({
                    y: n(latest.y, rect.top),
                    height: n(latest.height, rect.height),
                    opacity: n(latest.opacity, 1),
                  });
                }
              : undefined
          }
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
