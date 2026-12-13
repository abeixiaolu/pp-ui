"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import {
  animate,
  motion,
  motionValue,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "../../lib/motion";
import { cn } from "../../lib/cn";
import { spring, exitFallbackMs } from "../../lib/springs";
import { usePopupContainer } from "../../hooks/use-popup-container";
import { usePopupExit } from "../../hooks/use-popup-exit";
import { Kbd } from "../kbd";

// ---------------------------------------------------------------------------
// 常量与样式
// ---------------------------------------------------------------------------

const DEFAULT_DELAY = 200;
const DEFAULT_SKIP_DELAY = 300;
// 一条 Tooltip 关闭后气泡的停留时长：留给指针跨过相邻 trigger 的缝隙。
const GROUP_HOLD_MS = 150;
// 单行 tooltip 的字体字重（可变字体 normal）。
const FONT_NORMAL = "'wght' 400";
// 反色气泡的排版：caption 12/16、每侧 8/4 内边距。支持 text-box trim 时
// 改用 trim + 更大纵向内边距，保证两种浏览器下气泡都约 24px 高。
const bubbleLabelClass =
  "w-fit text-xs leading-4 px-2 py-1 whitespace-nowrap [text-box:trim-both_cap_alphabetic] supports-[text-box:trim-both]:py-2";
// 形状层 / 单条气泡共用的外观：深色 bg-spotlight 底 + text-inverse 文字，圆角跟随 Shape。
const bubbleSurfaceClass = "bg-spotlight text-inverse rounded-control";

type TooltipSide = "top" | "right" | "bottom" | "left";

/** 入场时 4px 的方向位移：从气泡一侧朝 trigger 收回。 */
function getSlideOffset(side: TooltipSide): { x?: number; y?: number } {
  switch (side) {
    case "top":
      return { y: 4 };
    case "bottom":
      return { y: -4 };
    case "left":
      return { x: 4 };
    case "right":
      return { x: -4 };
  }
}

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
  for (const key of motionConflictKeys) delete next[key];
  return next as Omit<T, (typeof motionConflictKeys)[number]>;
}

/** "⇧⌘O" → ["⇧","⌘","O"]；组合键每字符一个键帽，含空格的键名用数组传入。 */
function splitKeys(combo: string): string[] {
  return combo.match(/[⌘⇧⌥⌃]|[^⌘⇧⌥⌃+\s]+|\+$/g) ?? [];
}

// ---------------------------------------------------------------------------
// Contexts
// ---------------------------------------------------------------------------

/** 所有 Tooltip 的 portal 目标：Dialog / Sheet / 特定滚动容器内可覆写。 */
const TooltipPortalContainerContext = React.createContext<HTMLElement | null | undefined>(
  undefined
);

/** 是否已有外层 TooltipProvider，以及要下发给每个气泡的 disableHoverableContent。 */
const TooltipProviderMetaContext = React.createContext<{
  hasProvider: boolean;
  disableHoverableContent: boolean;
}>({ hasProvider: false, disableHoverableContent: false });

// ---------------------------------------------------------------------------
// TooltipPortalContainer
// ---------------------------------------------------------------------------

function TooltipPortalContainer({
  value,
  children,
}: {
  value: HTMLElement | null;
  children: React.ReactNode;
}) {
  return (
    <TooltipPortalContainerContext.Provider value={value}>
      {children}
    </TooltipPortalContainerContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export interface TooltipProviderProps {
  children: React.ReactNode;
  /** 悬停多久后打开，默认 200ms。 */
  delayDuration?: number;
  /** 上一条关闭后，相邻 Tooltip 在该窗口内打开会跳过延迟，默认 300ms。 */
  skipDelayDuration?: number;
  /** 关闭 hoverable content：指针离开 trigger 立刻关闭，气泡不接收指针。 */
  disableHoverableContent?: boolean;
}

/**
 * 统一管理一组 Tooltip 的打开延迟与 skipDelay。
 *
 * 只应在外层包一次：放在应用或区块级。没有它时，单个 Tooltip 会自包一层
 * 本地 Provider（否则跨 Tooltip 的 skipDelay 会被逐个实例打断）。
 */
function TooltipProvider({
  children,
  delayDuration = DEFAULT_DELAY,
  skipDelayDuration = DEFAULT_SKIP_DELAY,
  disableHoverableContent = false,
}: TooltipProviderProps) {
  return (
    <TooltipProviderMetaContext.Provider value={{ hasProvider: true, disableHoverableContent }}>
      <TooltipPrimitive.Provider delay={delayDuration} timeout={skipDelayDuration}>
        {children}
      </TooltipPrimitive.Provider>
    </TooltipProviderMetaContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// TooltipShortcut
// ---------------------------------------------------------------------------

/** 反色键帽：软键盘提示用。组合键每个字符一个键帽，读屏隐藏。 */
function TooltipShortcut({ children }: { children: string | readonly string[] }) {
  const keys = typeof children === "string" ? splitKeys(children) : children;
  if (keys.length === 0) return null;
  return (
    <span aria-hidden="true" className="-my-0.5 inline-flex shrink-0 items-center gap-0.5">
      {keys.map((key, i) => (
        <Kbd key={`${key}-${i}`}>{key}</Kbd>
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------
// TooltipGroup：共享气泡的交接状态
// ---------------------------------------------------------------------------

interface GroupEntry {
  shape: HTMLElement;
  content: () => React.ReactNode;
  isOpen: () => boolean;
  release: () => void;
  leave: () => void;
}

interface GroupStore {
  get: () => GroupEntry | null;
  set: (entry: GroupEntry | null) => void;
  /** 整组当前使用的 side（第一条实际被放到的方向）。 */
  side: () => TooltipSide | null;
  setSide: (side: TooltipSide | null) => void;
}

function createGroupStore(): GroupStore {
  let shown: GroupEntry | null = null;
  let side: TooltipSide | null = null;
  return {
    get: () => shown,
    set: (entry) => {
      shown = entry;
    },
    side: () => side,
    setSide: (next) => {
      side = next;
    },
  };
}

const TooltipGroupStoreContext = React.createContext<GroupStore | null>(null);

export interface TooltipGroupProps {
  children: React.ReactNode;
  /** 第一条 Tooltip 的悬停延迟，默认 200ms。 */
  delayDuration?: number;
  /** 组内上一条关闭后，其余 Tooltip 在该窗口内打开跳过延迟，默认 300ms。 */
  skipDelayDuration?: number;
}

/** 把 primitive 实际放了哪一侧读出来（考虑碰撞翻转）。 */
const placedSide = (el: HTMLElement): TooltipSide | null =>
  (el.closest<HTMLElement>("[data-side]")?.dataset.side as TooltipSide | undefined) ?? null;

/**
 * 一组相邻 Tooltip 共享一个气泡：指针在组内横移时，气泡从上一条的矩形
 * spring 到下一条的矩形，标签交叉淡入淡出，而不是关掉再开。
 */
function TooltipGroup({
  children,
  delayDuration = DEFAULT_DELAY,
  skipDelayDuration = DEFAULT_SKIP_DELAY,
}: TooltipGroupProps) {
  const [store] = React.useState(createGroupStore);
  // 滚动或 resize 后空间可能变化，清空整组 side，下一次打开重新判断。
  React.useEffect(() => {
    const reset = () => store.setSide(null);
    window.addEventListener("scroll", reset, { capture: true, passive: true });
    window.addEventListener("resize", reset);
    return () => {
      window.removeEventListener("scroll", reset, { capture: true });
      window.removeEventListener("resize", reset);
    };
  }, [store]);
  return (
    <TooltipGroupStoreContext.Provider value={store}>
      <TooltipProvider
        delayDuration={delayDuration}
        skipDelayDuration={skipDelayDuration}
        disableHoverableContent
      >
        {children}
      </TooltipProvider>
    </TooltipGroupStoreContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// GroupBubble：组内共享气泡的滑动动画
// ---------------------------------------------------------------------------

function createBubbleValues() {
  return {
    opacity: motionValue(0),
    slide: motionValue(0),
    left: motionValue(0),
    right: motionValue(0),
    top: motionValue(0),
    bottom: motionValue(0),
    rideX: motionValue(0),
    rideY: motionValue(0),
    label: motionValue(1),
    previous: motionValue(0),
  };
}

type BubbleTransition = { type?: "spring"; duration: number; bounce?: number };

// Radix 会把 tooltip 的 children 再渲染进一份视觉隐藏的 aria copy；那份没有
// data-side。Base UI 不复制，这里的守卫保留着，不会误伤真实气泡。
const inDescriptionCopy = (el: HTMLElement) => {
  const described = el.closest('[role="tooltip"]');
  return described !== null && !described.hasAttribute("data-side");
};

function GroupBubble({
  store,
  open,
  content,
  side,
  className,
  onExited,
}: {
  store: GroupStore;
  open: boolean;
  content: React.ReactNode;
  side: TooltipSide;
  className?: string;
  onExited: () => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const boxRef = React.useRef<HTMLDivElement>(null);
  const shapeRef = React.useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = React.useState<React.ReactNode>(null);
  const [mv] = React.useState(createBubbleValues);
  const latest = React.useRef({ open, content, side, reduceMotion, onExited });
  const live = React.useRef<{
    entry: GroupEntry | null;
    runs: { stop: () => void }[];
    hold?: ReturnType<typeof setTimeout>;
    released: boolean;
  }>({ entry: null, runs: [], released: false });

  React.useLayoutEffect(() => {
    latest.current = { open, content, side, reduceMotion, onExited };
  });

  React.useLayoutEffect(() => {
    const box = boxRef.current;
    const shapeEl = shapeRef.current;
    if (!box || !shapeEl || inDescriptionCopy(box)) return;
    const state = live.current;

    const settle = () => {
      clearTimeout(state.hold);
      for (const run of state.runs) run.stop();
      state.runs = [];
    };
    const play = (
      value: MotionValue<number>,
      to: number,
      transition: BubbleTransition,
      onComplete?: () => void
    ) => {
      state.runs.push(animate(value, to, { ...transition, onComplete }));
    };

    const me = (state.entry ??= {
      shape: shapeEl,
      content: () => latest.current.content,
      isOpen: () => latest.current.open,
      // 下一条接管：立刻消失，不再淡出。
      release: () => {
        settle();
        state.released = true;
        mv.opacity.set(0);
        latest.current.onExited();
      },
      // 下一条落在另一侧：立刻淡出，不横穿。
      leave: () => {
        settle();
        exit();
      },
    });

    // 单条的入场：淡入 + 朝 trigger 收回 4px。
    const enter = () => {
      const { side: from, reduceMotion: still } = latest.current;
      for (const value of [mv.left, mv.right, mv.top, mv.bottom, mv.rideX, mv.rideY]) {
        value.set(0);
      }
      mv.label.set(1);
      mv.previous.set(0);
      mv.slide.set(still ? 0 : from === "top" || from === "left" ? 4 : -4);
      play(mv.slide, 0, spring.fast);
      play(mv.opacity, 1, spring.fast);
    };

    // 先长成被替换气泡的形状，再 spring 到自己的矩形。inset 负责形变
    // （scale 会把圆角拉变形），标签沿中心骑乘并交叉淡入淡出。
    const glide = (from: GroupEntry) => {
      const a = from.shape.getBoundingClientRect();
      const previousContent = from.content();
      from.release();
      const b = box.getBoundingClientRect();
      // client rect 是屏幕像素；祖先被缩放时按比例还原。
      const scale = b.width / box.offsetWidth || 1;
      flushSync(() => setPrevious(previousContent));
      const moves: [MotionValue<number>, number][] = [
        [mv.left, (a.left - b.left) / scale],
        [mv.right, (b.right - a.right) / scale],
        [mv.top, (a.top - b.top) / scale],
        [mv.bottom, (b.bottom - a.bottom) / scale],
        [mv.rideX, (a.left + a.right - b.left - b.right) / 2 / scale],
        [mv.rideY, (a.top + a.bottom - b.top - b.bottom) / 2 / scale],
      ];
      for (const [value, start] of moves) {
        if (latest.current.reduceMotion) {
          value.set(0);
        } else {
          value.set(start);
          play(value, 0, spring.fast);
        }
      }
      mv.slide.set(0);
      mv.opacity.set(1);
      mv.label.set(0);
      play(mv.label, 1, spring.fast);
      mv.previous.set(1);
      play(mv.previous, 0, spring.fast.exit, () => setPrevious(null));
    };

    const exit = () => {
      // 此后打开的相邻 Tooltip 会重新走普通入场。
      if (store.get() === me) store.set(null);
      play(mv.opacity, 0, spring.fast.exit, () => {
        if (!latest.current.open) latest.current.onExited();
      });
    };

    if (open) {
      settle();
      state.released = false;
      const shown = store.get();
      if (!shown) {
        enter();
        store.set(me);
        // 提交后再读实际落点：整组从这里开始用它。
        const frame = requestAnimationFrame(() => {
          store.setSide(placedSide(box));
        });
        return () => cancelAnimationFrame(frame);
      }
      if (shown === me) {
        // 在自己的停留期内重新打开：它没有离开，恢复状态即可。
        play(mv.slide, 0, spring.fast);
        play(mv.opacity, 1, spring.fast);
        return;
      }
      // 邻居正在显示：先隐藏，等 primitive 完成定位（提交后的微任务）再接管。
      mv.opacity.set(0);
      const frame = requestAnimationFrame(() => {
        const from = store.get();
        const placed = placedSide(box);
        store.set(me);
        store.setSide(placed);
        if (!from || from === me || from.isOpen() || !from.shape.isConnected) {
          enter();
        } else if (placedSide(from.shape) === placed) {
          glide(from);
        } else {
          // 这一条翻到了 trigger 的另一侧：横穿按钮会很怪，改为淡入淡出，
          // 整组仍停在这一侧。
          from.leave();
          enter();
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    if (state.released) return;
    if (store.get() !== me) {
      exit();
      return;
    }
    state.hold = setTimeout(exit, GROUP_HOLD_MS);
    return () => clearTimeout(state.hold);
  }, [open, store, mv]);

  React.useEffect(() => {
    const state = live.current;
    return () => {
      clearTimeout(state.hold);
      for (const run of state.runs) run.stop();
      if (state.entry && store.get() === state.entry) store.set(null);
    };
  }, [store]);

  const label = cn(bubbleLabelClass, "relative", className);

  return (
    <motion.div
      ref={boxRef}
      className="relative"
      style={{
        opacity: mv.opacity,
        ...(side === "top" || side === "bottom" ? { y: mv.slide } : { x: mv.slide }),
      }}
    >
      <motion.div
        ref={shapeRef}
        className="bg-spotlight rounded-control absolute"
        style={{ left: mv.left, right: mv.right, top: mv.top, bottom: mv.bottom }}
      />
      <motion.div
        className={cn(label, "text-inverse")}
        style={{
          fontVariationSettings: FONT_NORMAL,
          x: mv.rideX,
          y: mv.rideY,
          opacity: mv.label,
        }}
      >
        {content}
      </motion.div>
      {previous != null && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <motion.div
            className={cn(label, "text-inverse w-max")}
            style={{
              fontVariationSettings: FONT_NORMAL,
              x: mv.rideX,
              y: mv.rideY,
              opacity: mv.previous,
            }}
          >
            {previous}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// SingleBubble：单条 Tooltip 的入场 / 退场
// ---------------------------------------------------------------------------

function SingleBubble({
  open,
  content,
  side,
  className,
  reduceMotion,
  onExited,
}: {
  open: boolean;
  content: React.ReactNode;
  side: TooltipSide;
  className?: string;
  reduceMotion: boolean;
  onExited: () => void;
}) {
  const slideOffset = reduceMotion ? {} : getSlideOffset(side);
  return (
    <motion.div
      className={cn(bubbleSurfaceClass, bubbleLabelClass, "w-fit", className)}
      style={{ fontVariationSettings: FONT_NORMAL }}
      initial={{ opacity: 0, ...slideOffset }}
      animate={{ opacity: open ? 1 : 0, x: 0, y: 0 }}
      transition={open ? spring.fast : spring.fast.exit}
      onAnimationComplete={() => {
        if (!open) onExited();
      }}
    >
      {content}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// ContentTooltip：content/children 形式的公开 Tooltip
// ---------------------------------------------------------------------------

export interface TooltipProps {
  /** 气泡内容，必填。 */
  content: React.ReactNode;
  /** 单个 trigger，必填。内部用 render/asChild 渲染，需能转发 ref。 */
  children: React.ReactElement;
  /** 期望方向，默认 "top"（组内以整组 side 为准）。 */
  side?: TooltipSide;
  /** 与 trigger 的间距，默认 8。 */
  sideOffset?: number;
  /** 悬停延迟，默认继承 TooltipProvider（否则 200ms）。 */
  delayDuration?: number;
  /** 加到气泡本体上的 class。 */
  className?: string;
  /** 加到 portal 内容（popper wrapper）上的 class；传 z-index 可整体抬升。 */
  contentClassName?: string;
  /** true 强制打开，false 强制关闭，undefined 走 hover/focus。 */
  forceOpen?: boolean;
  /** 只沿一个轴跟随指针，另一轴仍由 side 锚定。 */
  followCursor?: "x" | "y";
  /** 内部 open 状态变化时回调，先于 forceOpen 生效。 */
  onOpenChange?: (open: boolean) => void;
  /** 指针能否移到气泡上并保持打开，默认 true。 */
  hoverable?: boolean;
  /** 便捷展示一组键帽（等价于在 content 里放 TooltipShortcut）。 */
  shortcut?: string | readonly string[];
}

function ContentTooltip({
  content: label,
  children,
  side: sideProp = "top",
  sideOffset = 8,
  delayDuration,
  className,
  contentClassName,
  forceOpen,
  followCursor,
  onOpenChange: onOpenChangeProp,
  hoverable = true,
  shortcut,
}: TooltipProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = forceOpen !== undefined ? forceOpen : internalOpen;
  // Base UI 的 Tooltip 不自动串 role/aria-describedby；这里补齐，保证读屏能
  // 从 trigger 读到一个有意义的描述（取消/进入都跟随真正的 open）。
  const tooltipId = React.useId();
  const reduceMotion = useReducedMotion() ?? false;
  const portalContainerCtx = React.useContext(TooltipPortalContainerContext);
  const configContainer = usePopupContainer();
  const portalContainer = portalContainerCtx ?? configContainer;
  const providerMeta = React.useContext(TooltipProviderMetaContext);
  const groupStore = React.useContext(TooltipGroupStoreContext);

  const { actionsRef, rootOpen, onOpenChange } = usePopupExit<
    TooltipPrimitive.Root.Actions,
    TooltipPrimitive.Root.ChangeEventDetails
  >(
    open,
    (next) => {
      setInternalOpen(next);
      onOpenChangeProp?.(next);
    },
    undefined
  );

  // 反色键帽放在标签右侧，间距 8px；flex 行会逃逸 text-box trim，故标签再 trim 一次。
  const content =
    shortcut == null || shortcut.length === 0 ? (
      label
    ) : (
      <span className="flex items-center gap-2">
        <span className="[text-box:trim-both_cap_alphabetic]">{label}</span>
        <TooltipShortcut>{shortcut}</TooltipShortcut>
      </span>
    );

  // 组内整组共享同一个 side；组外用自己的 side。
  const side = groupStore?.side() ?? sideProp;
  // 组内气泡始终不接指针；hoverable=false 或 provider 关闭内容悬停时也不接。
  const passThrough = !!groupStore || !hoverable || providerMeta.disableHoverableContent;

  // followCursor：用 motion value 记录偏移，pointer move 里直接 set，
  // 不触发 React 重渲染。
  const followOffset = useMotionValue(0);
  React.useEffect(() => {
    if (forceOpen && followCursor) followOffset.set(0);
  }, [forceOpen, followCursor, followOffset]);
  const handleFollowMove = followCursor
    ? (event: React.PointerEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        followOffset.set(
          followCursor === "y"
            ? event.clientY - (rect.top + rect.height / 2)
            : event.clientX - (rect.left + rect.width / 2)
        );
      }
    : undefined;

  // 兜底卸载：onAnimationComplete / onExited 是主信号；后台标签页动画卡住时，
  // 用退出时长（组内再加停留期）强制卸载。
  const exitMs = exitFallbackMs(spring.fast) + (groupStore ? GROUP_HOLD_MS : 0);
  React.useEffect(() => {
    if (open) return;
    const id = setTimeout(() => actionsRef.current?.unmount(), exitMs);
    return () => clearTimeout(id);
  }, [open, exitMs, actionsRef]);

  const handleExitComplete = () => {
    if (!open) actionsRef.current?.unmount();
  };

  const tooltip = (
    <TooltipPrimitive.Root
      open={rootOpen}
      onOpenChange={onOpenChange}
      actionsRef={actionsRef}
      disableHoverablePopup={passThrough}
    >
      <TooltipPrimitive.Trigger
        render={children}
        delay={delayDuration}
        onPointerMove={handleFollowMove}
        aria-describedby={open ? tooltipId : undefined}
      />
      <TooltipPrimitive.Portal container={portalContainer ?? undefined}>
        <TooltipPrimitive.Positioner
          side={side}
          sideOffset={sideOffset}
          align="center"
          className={cn(
            "isolate z-[var(--z-tooltip,70)]",
            passThrough && "pointer-events-none",
            contentClassName
          )}
        >
          <TooltipPrimitive.Popup
            data-slot="tooltip-content"
            id={tooltipId}
            role="tooltip"
            render={(popupProps, state) => {
              const {
                style: baseStyle,
                ref: popupRef,
                ...baseProps
              } = popupProps as React.HTMLAttributes<HTMLDivElement> & {
                ref?: React.Ref<HTMLDivElement>;
              };
              const rest = omitMotionProps(baseProps);
              const resolvedSide = ((state.side as TooltipSide | undefined) ?? side) as TooltipSide;
              return (
                <motion.div
                  {...rest}
                  ref={popupRef}
                  className="outline-none"
                  style={baseStyle as React.CSSProperties | undefined}
                >
                  <motion.div
                    style={
                      followCursor === "y"
                        ? { y: followOffset }
                        : followCursor === "x"
                          ? { x: followOffset }
                          : undefined
                    }
                  >
                    {groupStore ? (
                      <GroupBubble
                        store={groupStore}
                        open={open}
                        content={content}
                        side={side}
                        className={className}
                        onExited={handleExitComplete}
                      />
                    ) : (
                      <SingleBubble
                        open={open}
                        content={content}
                        side={resolvedSide}
                        className={className}
                        reduceMotion={reduceMotion}
                        onExited={handleExitComplete}
                      />
                    )}
                  </motion.div>
                </motion.div>
              );
            }}
          />
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );

  // 没有外层 Provider 时自包一层，保证 primitive 有延迟组可用。
  if (providerMeta.hasProvider) return tooltip;

  return (
    <TooltipPrimitive.Provider delay={delayDuration ?? DEFAULT_DELAY} timeout={DEFAULT_SKIP_DELAY}>
      {tooltip}
    </TooltipPrimitive.Provider>
  );
}

// ---------------------------------------------------------------------------
// 兼容层：旧的分体式 API（Tooltip / TooltipTrigger / TooltipContent）
// ---------------------------------------------------------------------------

type TooltipActions = TooltipPrimitive.Root.Actions;

const TooltipExitContext = React.createContext<{
  open: boolean;
  actionsRef: React.RefObject<TooltipActions | null>;
} | null>(null);

interface TooltipRootProps {
  content?: undefined;
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails: TooltipPrimitive.Root.ChangeEventDetails) => void;
  actionsRef?: React.RefObject<TooltipActions | null>;
}

function CompoundTooltip({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  actionsRef: actionsRefProp,
  children,
  ...rest
}: TooltipRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = React.useCallback(
    (next: boolean, eventDetails: TooltipPrimitive.Root.ChangeEventDetails) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [openProp, onOpenChange]
  );
  const {
    actionsRef,
    rootOpen,
    onOpenChange: handleOpenChange,
  } = usePopupExit<TooltipActions, TooltipPrimitive.Root.ChangeEventDetails>(
    open,
    setOpen,
    actionsRefProp
  );
  const exit = React.useMemo(() => ({ open, actionsRef }), [open, actionsRef]);

  return (
    <TooltipExitContext.Provider value={exit}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        open={rootOpen}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        {...rest}
      >
        {children}
      </TooltipPrimitive.Root>
    </TooltipExitContext.Provider>
  );
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  const exit = React.useContext(TooltipExitContext);
  const exitOpen = exit?.open ?? true;
  const exitActionsRef = exit?.actionsRef;
  const reduceMotion = useReducedMotion() ?? false;
  const popupContainer = usePopupContainer();

  React.useEffect(() => {
    if (exitOpen) return;
    const id = setTimeout(() => exitActionsRef?.current?.unmount(), exitFallbackMs(spring.fast));
    return () => clearTimeout(id);
  }, [exitOpen, exitActionsRef]);

  return (
    <TooltipPrimitive.Portal container={popupContainer}>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-[var(--z-tooltip,70)]"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          {...props}
          render={(popupProps, state) => {
            const ending = state.transitionStatus === "ending" || !exitOpen;
            const {
              style: baseStyle,
              ref: popupRef,
              ...baseProps
            } = popupProps as React.HTMLAttributes<HTMLDivElement> & {
              ref?: React.Ref<HTMLDivElement>;
            };
            const rest = omitMotionProps(baseProps);
            const resolvedSide = ((state.side as TooltipSide | undefined) ?? side) as TooltipSide;
            return (
              <motion.div
                {...rest}
                ref={popupRef}
                className="outline-none"
                style={baseStyle as React.CSSProperties | undefined}
              >
                <SingleBubble
                  open={!ending}
                  content={children}
                  side={resolvedSide}
                  className={cn("inline-flex items-center gap-1.5", className)}
                  reduceMotion={reduceMotion}
                  onExited={() => exitActionsRef?.current?.unmount()}
                />
              </motion.div>
            );
          }}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

// ---------------------------------------------------------------------------
// Tooltip：content 形式（主） / 分体式（兼容）
// ---------------------------------------------------------------------------

function Tooltip(props: TooltipProps | TooltipRootProps) {
  if ("content" in props) {
    return <ContentTooltip {...(props as TooltipProps)} />;
  }
  return <CompoundTooltip {...(props as TooltipRootProps)} />;
}

export {
  Tooltip,
  TooltipGroup,
  TooltipPortalContainer,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
  TooltipContent,
};
export type { TooltipSide };
