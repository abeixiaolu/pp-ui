"use client";

import {
  useCallback,
  useRef,
  type Dispatch,
  type FocusEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import type { UseFluidHoverReturn } from "./use-fluid-hover";

/** 容器内被原语高亮的项的流动下标，没有则为 `null`。 */
export function findHighlightedIndex(
  container: HTMLElement,
  attribute = "data-highlighted"
): number | null {
  const item = container
    .querySelector(`[${attribute}]:not([${attribute}="false"])`)
    ?.closest<HTMLElement>("[data-fluid-hover-index]");
  return item ? Number(item.dataset.fluidHoverIndex) : null;
}

/**
 * 把原语自己的高亮属性（Base UI 的 `data-highlighted`、cmdk 的 `data-selected`）
 * 同步到流动高亮，键盘导航时填充跟着当前项走。返回挂到列表容器上的回调 ref，
 * 浮层按需挂载时也能接上。
 *
 * 高亮被清空时，指针仍在列表内则保留流动高亮：指针经过项间缝隙时原语会清空，
 * 由 `useFluidHover` 自己决定是否淡出。
 */
export function useFluidHoverKeyboard(
  setActiveIndex: Dispatch<SetStateAction<number | null>>,
  attribute = "data-highlighted"
) {
  const observerRef = useRef<MutationObserver | null>(null);
  return useCallback(
    (container: HTMLElement | null) => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (!container) return;
      // 挂载时已有的高亮（如 cmdk 默认选中首项）不会触发 mutation，先同步一次；
      // 合并 ref 每次渲染都会重挂，指针在内时以指针为准
      const initial = findHighlightedIndex(container, attribute);
      if (initial !== null && !container.matches(":hover")) setActiveIndex(initial);
      const observer = new MutationObserver(() => {
        const index = findHighlightedIndex(container, attribute);
        if (index !== null || !container.matches(":hover")) setActiveIndex(index);
      });
      // childList：过滤后重新挂载的项可能自带高亮属性
      observer.observe(container, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: [attribute],
      });
      observerRef.current = observer;
    },
    [setActiveIndex, attribute]
  );
}

/** 聚焦时高亮跟随焦点：原语用真实焦点而非属性标记当前项时（导航菜单、菜单栏触发器）。 */
export function focusFluidHoverItem(setActiveIndex: Dispatch<SetStateAction<number | null>>) {
  return (e: FocusEvent) => {
    const item = (e.target as HTMLElement).closest?.<HTMLElement>("[data-fluid-hover-index]");
    // 浮层里的焦点经 React 树冒泡上来，不属于本列表
    if (item && e.currentTarget.contains(item)) {
      setActiveIndex(Number(item.dataset.fluidHoverIndex));
    }
  };
}

const OPEN_ATTR = "data-popup-open";

/**
 * 触发器条（菜单栏、导航菜单）：指针离开或焦点移出后，高亮停在展开的触发器上，
 * 代替静态的展开底色；键盘聚焦时高亮跟随焦点。返回值直接展开到容器上。
 */
export function useFluidHoverTriggerBar(
  containerRef: RefObject<HTMLElement | null>,
  hover: Pick<UseFluidHoverReturn, "handlers" | "setActiveIndex">
) {
  const { handlers, setActiveIndex } = hover;
  const ref = useFluidHoverKeyboard(setActiveIndex, OPEN_ATTR);
  const settle = () => {
    const container = containerRef.current;
    if (container && !container.matches(":hover")) {
      setActiveIndex(findHighlightedIndex(container, OPEN_ATTR));
    }
  };
  return {
    ref,
    onMouseEnter: handlers.onMouseEnter,
    onMouseMove: handlers.onMouseMove,
    onClick: handlers.onClick,
    onMouseLeave: () => {
      handlers.onMouseLeave();
      settle();
    },
    onFocus: focusFluidHoverItem(setActiveIndex),
    onBlur: (e: FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) settle();
    },
  };
}
