"use client";

import {
  useCallback,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from "react";

/** 可高亮项的识别属性；也可直接用 `setActiveElement(el)` 指定任意元素。 */
export const FLUID_HOVER_ITEM_ATTR = "data-fluid-hover-item";

/**
 * 容器基础类名：`position: relative` + `isolation: isolate`，为指示层的
 * 负层级建立独立层叠上下文，保证指示层沉在内容之下。
 */
export const FLUID_HOVER_CONTAINER_CLASS = "ui-fluid-hover-container";

/**
 * 指示层的基础类名。定位、`pointer-events: none`、层级与过渡都定义在
 * `tokens.css` 的 `.ui-fluid-hover` 中，这里只负责驱动 CSS 变量。
 */
export const FLUID_HOVER_INDICATOR_CLASS = "ui-fluid-hover";

export interface UseFluidHoverOptions {
  /** 相邻项之间平滑切换的时长（毫秒），默认 180ms。 */
  moveDuration?: number;
  /** 相邻项之间平滑切换的缓动函数，默认 `cubic-bezier(0.2, 0, 0, 1)`。 */
  moveEase?: string;
  /** 识别可高亮项的属性名，默认 `data-fluid-hover-item`。 */
  itemAttribute?: string;
}

export interface UseFluidHoverResult<T extends HTMLElement = HTMLDivElement> {
  /** 挂到包裹指示层与各项的定位容器上（需 `position: relative`）。 */
  containerRef: RefObject<T | null>;
  /** 容器基础类名（`position: relative` + `isolation: isolate`）。 */
  containerClassName: string;
  /** 挂到绝对定位的指示层元素上。 */
  indicatorRef: RefObject<HTMLDivElement | null>;
  /** 指示层的基础类名，直接作为指示层的 `className`。 */
  indicatorClassName: string;
  /** 展开到容器上的指针事件处理器。 */
  handlers: {
    onMouseEnter: (event: ReactMouseEvent<T>) => void;
    onMouseMove: (event: ReactMouseEvent<T>) => void;
    onMouseLeave: () => void;
  };
  /** 当前被高亮的元素，没有则为 `null`。 */
  activeElement: HTMLElement | null;
  /**
   * 以编程方式高亮某项（键盘 ↑/↓、焦点迁移）。与鼠标共用同一指示层，
   * 不会出现“双高亮”。传 `null` 等价于 `clear()`。
   */
  setActiveElement: (element: HTMLElement | null) => void;
  /** 原地淡出并清空高亮，不回弹。 */
  clear: () => void;
}

const DEFAULT_MOVE_DURATION = 180;
const DEFAULT_MOVE_EASE = "cubic-bezier(0.2, 0, 0, 1)";

/**
 * 流体悬停背景（CSS 变量驱动，零动画库依赖）。
 *
 * 三段式状态机：
 *  - Enter：首次移入容器（指示层尚不可见）时，直接把几何位置钉到目标项，
 *    仅做 `opacity` 淡入——指示层不开启位移动画，绝不会从左上角或上次位置
 *    “飞入”。
 *  - Move：已经可见后在各选项间切换，开启 `transform / width / height` 的
 *    平滑过渡（默认 180ms）。
 *  - Leave：移出容器时保留当前位置，`opacity` 淡出（`var(--duration-fast)`），
 *    不位移、不回弹。
 *
 * 指示层通过 `--hover-x / --hover-y / --hover-w / --hover-h / --hover-opacity`
 * 这些 CSS 变量定位与显示，`data-moving="true"` 时才启用位移动画。键盘与鼠标
 * 都走同一条 `show` 通道，因此共用同一个滑动块，避免双高亮。
 */
export function useFluidHover<T extends HTMLElement = HTMLDivElement>(
  options: UseFluidHoverOptions = {}
): UseFluidHoverResult<T> {
  const {
    moveDuration = DEFAULT_MOVE_DURATION,
    moveEase = DEFAULT_MOVE_EASE,
    itemAttribute = FLUID_HOVER_ITEM_ATTR,
  } = options;

  const containerRef = useRef<T | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  // 当前高亮元素与“指示层是否可见”的镜像，供事件处理器同步读取，避免闭包陈旧。
  const activeRef = useRef<HTMLElement | null>(null);
  const visibleRef = useRef(false);
  const [activeElement, setActiveElementState] = useState<HTMLElement | null>(null);

  // 把可配置的切换时长/缓动写进指示层变量，CSS 侧以 var(..., fallback) 读取。
  const applyMotionVars = useCallback(() => {
    const indicator = indicatorRef.current;
    if (!indicator) return;
    indicator.style.setProperty("--hover-move-duration", `${moveDuration}ms`);
    indicator.style.setProperty("--hover-move-ease", moveEase);
  }, [moveDuration, moveEase]);

  // 相对容器的几何位置（容器 padding box 坐标，含滚动偏移）。
  const writeGeometry = useCallback((element: HTMLElement) => {
    const indicator = indicatorRef.current;
    const container = containerRef.current;
    if (!indicator || !container) return;
    const containerRect = container.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const x = rect.left - containerRect.left - container.clientLeft + container.scrollLeft;
    const y = rect.top - containerRect.top - container.clientTop + container.scrollTop;
    indicator.style.setProperty("--hover-x", `${x}px`);
    indicator.style.setProperty("--hover-y", `${y}px`);
    indicator.style.setProperty("--hover-w", `${rect.width}px`);
    indicator.style.setProperty("--hover-h", `${rect.height}px`);
  }, []);

  // 唯一的显示通道：鼠标移动与键盘导航都从这里进来，保证共用同一个指示层。
  const show = useCallback(
    (element: HTMLElement) => {
      const indicator = indicatorRef.current;
      if (!indicator) return;

      // 只有“已经可见”再换项才算 Move；否则是 Enter（首次进入或淡出后重现）。
      const moving = visibleRef.current;
      if (moving) indicator.setAttribute("data-moving", "true");
      else indicator.removeAttribute("data-moving");

      applyMotionVars();
      writeGeometry(element);
      indicator.style.setProperty("--hover-opacity", "1");

      // 记录当前项，供消费方抑制无头组件自带的静态高亮，避免双高亮。
      if (activeRef.current && activeRef.current !== element) {
        activeRef.current.removeAttribute("data-fluid-hover-active");
      }
      element.setAttribute("data-fluid-hover-active", "");
      activeRef.current = element;
      visibleRef.current = true;
      setActiveElementState(element);
    },
    [applyMotionVars, writeGeometry]
  );

  const clear = useCallback(() => {
    visibleRef.current = false;
    if (activeRef.current) {
      activeRef.current.removeAttribute("data-fluid-hover-active");
      activeRef.current = null;
    }
    const indicator = indicatorRef.current;
    if (indicator) {
      // 保留最后的几何位置，仅淡出——不回弹、不滑走。
      indicator.removeAttribute("data-moving");
      indicator.style.setProperty("--hover-opacity", "0");
    }
    setActiveElementState(null);
  }, []);

  const setActiveElement = useCallback(
    (element: HTMLElement | null) => {
      if (!element) {
        clear();
        return;
      }
      if (element === activeRef.current) return;
      show(element);
    },
    [clear, show]
  );

  const onMouseEnter = useCallback(() => {
    // 重新进入容器：下一次定位按 Enter 处理，仅淡入不飞入。
    visibleRef.current = false;
  }, []);

  const onMouseMove = useCallback(
    (event: ReactMouseEvent<T>) => {
      const container = containerRef.current;
      if (!container) return;
      const target = event.target as Element | null;
      const item = target?.closest<HTMLElement>(`[${itemAttribute}]`) ?? null;
      if (!item || !container.contains(item)) return;
      if (item === activeRef.current) return;
      show(item);
    },
    [itemAttribute, show]
  );

  const onMouseLeave = useCallback(() => {
    clear();
  }, [clear]);

  return {
    containerRef,
    containerClassName: FLUID_HOVER_CONTAINER_CLASS,
    indicatorRef,
    indicatorClassName: FLUID_HOVER_INDICATOR_CLASS,
    handlers: { onMouseEnter, onMouseMove, onMouseLeave },
    activeElement,
    setActiveElement,
    clear,
  };
}
