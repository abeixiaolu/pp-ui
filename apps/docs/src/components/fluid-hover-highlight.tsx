import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@palmpay/ui";
import { spring } from "@/lib/springs";
import type { ItemRect, UseFluidHoverReturn } from "@/lib/use-fluid-hover";

/** 高亮从 hook 上读的字段：当前项、测量矩形、是否量完、指针进入次数。 */
export type FluidHoverSource = Pick<
  UseFluidHoverReturn,
  "activeIndex" | "itemRects" | "isMeasured" | "session"
>;

interface HighlightFromHook {
  /** hook 的返回值。量完后停在 `itemRects[activeIndex]`，并按 session 重新入场。 */
  hover: FluidHoverSource;
  /** 保留状态但不显示，例如弹层已关闭。 */
  hidden?: boolean;
  rect?: never;
  session?: never;
}

interface HighlightFromRect {
  /** 容器坐标系里要停住的矩形。`null` 时淡出。 */
  rect: ItemRect | null;
  /** 指针进入次数。变化时在 `from ?? rect` 处重新淡入，而不是从上次位置滑过来。 */
  session: number;
  hover?: never;
  hidden?: never;
}

export type FluidHoverHighlightProps = (HighlightFromHook | HighlightFromRect) & {
  /** 新一次进入从哪里淡入。默认就是当前项自己。 */
  from?: ItemRect | null;
  /** `false` 时新一次进入不淡入，直接不透明。 */
  fadeIn?: boolean;
  /** 圆角、层级。容器需要 `position: relative`。 */
  className?: string;
  /** 位移弹簧。默认 `spring.fast`。`false` 表示布局重排后直接跳到新位置。透明度始终 0.08s。 */
  transition?: Transition | false;
  /** 每一帧的当前位置和透明度，给需要跟着色块走的东西用。 */
  onFrame?: (box: { y: number; height: number; opacity: number }) => void;
  /** 跟着色块一起移动、淡入淡出的内容。 */
  children?: ReactNode;
};

const fade: Transition = { duration: 0.08 };
const snap: Transition = { duration: 0 };

/** 把测量矩形变成动画目标：位置用 transform，尺寸用布局。 */
export function toTarget(rect: ItemRect) {
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
}

/** 减弱动效时只保留透明度变化，位移直接到位。 */
export function resolveHighlightTransition(
  transition: Transition | false | undefined,
  reduceMotion: boolean
): Transition {
  const positional = transition === false || reduceMotion ? snap : (transition ?? spring.fast);
  return { ...positional, opacity: fade };
}

/** 一组 props 对应的矩形和进入次数。 */
export function resolveHighlightSource(props: FluidHoverHighlightProps): {
  rect: ItemRect | null;
  session: number;
} {
  if (props.hover) {
    const { activeIndex, itemRects, isMeasured, session } = props.hover;
    const rect =
      !props.hidden && isMeasured && activeIndex !== null ? (itemRects[activeIndex] ?? null) : null;
    return { rect, session };
  }
  return { rect: props.rect, session: props.session };
}

export function FluidHoverHighlight(props: FluidHoverHighlightProps) {
  const { from, fadeIn = true, className, transition, onFrame, children } = props;
  const { rect, session } = resolveHighlightSource(props);
  const reduceMotion = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {rect && (
        <motion.div
          key={session}
          data-slot="fluid-hover-highlight"
          className={cn(
            "pointer-events-none absolute top-0 left-0 bg-[var(--ff-hover)]",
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
