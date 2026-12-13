import {
  createElement,
  useEffect,
  useLayoutEffect,
  useState,
  type MouseEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { usePopupContainer } from "../hooks/use-popup-container";

/**
 * 进入/退出编排跟随「解析后」的侧边——碰撞翻转后 Positioner 真正落在的一侧，而非请求侧。
 * 原语会在 Positioner（或 Content 本身）上打上 `data-side`；这些规则把它变成
 * transform-origin 与 4px 滑入偏移，使翻到锚点上方的浮层从底边向上生长。
 * Motion 在 tween 启动时解析 CSS 变量，此时定位已稳定。
 */
export const popupMotionClass =
  "origin-top [--popup-enter-y:-4px] " +
  "data-[side=top]:origin-bottom data-[side=top]:[--popup-enter-y:4px] " +
  "[[data-side=top]_&]:origin-bottom [[data-side=top]_&]:[--popup-enter-y:4px] " +
  "data-[side=left]:origin-right data-[side=left]:[--popup-enter-y:0px] " +
  "[[data-side=left]_&]:origin-right [[data-side=left]_&]:[--popup-enter-y:0px] " +
  "data-[side=right]:origin-left data-[side=right]:[--popup-enter-y:0px] " +
  "[[data-side=right]_&]:origin-left [[data-side=right]_&]:[--popup-enter-y:0px]";

/** 浮层内计为键盘导航（获得环）的按键。 */
export const POPUP_NAV_KEYS = [
  "ArrowDown",
  "ArrowUp",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Tab",
];

/**
 * Fluid Hover 需跳过的行：禁用行既不是目标也不是悬停停靠点，
 * 无论原语用哪种属性标记。
 */
export function isDisabledRow(el: HTMLElement): boolean {
  return el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-disabled");
}

/** 判断某轴上元素是否仍可滚动。 */
function canScroll(overflow: string, delta: number, at: number, size: number, view: number) {
  if (!delta || (overflow !== "auto" && overflow !== "scroll")) return false;
  return delta < 0 ? at > 0 : Math.ceil(at + view) < size;
}

/** 在 `el` 附近找到该滚轮增量会推动的最近可滚元素（不含 document）。 */
function scrollerFor(el: Element, dx: number, dy: number): Element | null {
  const root = document.scrollingElement;
  for (
    let node: Element | null = el;
    node && node !== root && node !== document.body;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node);
    if (
      canScroll(style.overflowY, dy, node.scrollTop, node.scrollHeight, node.clientHeight) ||
      canScroll(style.overflowX, dx, node.scrollLeft, node.scrollWidth, node.clientWidth)
    )
      return node;
  }
  return null;
}

/**
 * 铺在页面上、刚好压在打开浮层之下的透明层。浮层打开期间指针不会点亮别处，
 * 触发器保持唯一标记态；点在该层上等同点在浮层外，从而关闭。
 * 渲染在浮层内容旁，切勿放进内容内部。
 *
 * `anchor` 可在某个仍保持可交互的元素上挖洞（如 Combobox 输入框）。
 */
export function PopupShield({
  open,
  anchor,
}: {
  open: boolean;
  anchor?: RefObject<Element | null>;
}) {
  const popupContainer = usePopupContainer();
  const [shield, setShield] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const el = anchor?.current;
    if (!shield || !el) return;
    const cut = () => {
      const r = el.getBoundingClientRect();
      shield.style.setProperty(
        "clip-path",
        "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, " +
          `${r.left}px ${r.top}px, ${r.left}px ${r.bottom}px, ${r.right}px ${r.bottom}px, ` +
          `${r.right}px ${r.top}px, ${r.left}px ${r.top}px)`
      );
    };
    cut();
    const observer = new ResizeObserver(cut);
    observer.observe(el);
    observer.observe(document.body);
    window.addEventListener("scroll", cut, true);
    window.addEventListener("resize", cut);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", cut, true);
      window.removeEventListener("resize", cut);
    };
  }, [shield, anchor]);

  useEffect(() => {
    if (!shield) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const under = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find((el) => el.getAttribute("data-slot") !== "popup-shield");
      const scroller = under && scrollerFor(under, e.deltaX, e.deltaY);
      if (!scroller) return;
      e.preventDefault();
      const unit =
        e.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? scroller.clientHeight
            : 1;
      scroller.scrollBy(e.deltaX * unit, e.deltaY * unit);
    };
    shield.addEventListener("wheel", onWheel, { passive: false });
    return () => shield.removeEventListener("wheel", onWheel);
  }, [shield]);

  const target = popupContainer ?? (typeof document !== "undefined" ? document.body : null);
  if (!open || !target) return null;
  return createPortal(
    createElement("div", {
      ref: setShield,
      "aria-hidden": true,
      "data-slot": "popup-shield",
      className: "pointer-events-auto fixed inset-0 z-[calc(var(--z-popover,50)-1)]",
      onContextMenu: (e: MouseEvent) => e.preventDefault(),
    }),
    target
  );
}
