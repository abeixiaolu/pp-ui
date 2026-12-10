import {
  createElement,
  useEffect,
  useLayoutEffect,
  useState,
  type MouseEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export const popupPositionerClass = "z-(--pp-z-popover) outline-none";

export const popupMotionClass = [
  "origin-top [--popup-enter-x:0px] [--popup-enter-y:-4px]",
  "data-side=bottom:origin-top data-side=bottom:[--popup-enter-x:0px] data-side=bottom:[--popup-enter-y:-4px]",
  "in-data-side=bottom:origin-top in-data-side=bottom:[--popup-enter-x:0px] in-data-side=bottom:[--popup-enter-y:-4px]",
  "data-side=top:origin-bottom data-side=top:[--popup-enter-x:0px] data-side=top:[--popup-enter-y:4px]",
  "in-data-side=top:origin-bottom in-data-side=top:[--popup-enter-x:0px] in-data-side=top:[--popup-enter-y:4px]",
  "data-side=left:origin-right data-side=left:[--popup-enter-x:4px] data-side=left:[--popup-enter-y:0px]",
  "in-data-side=left:origin-right in-data-side=left:[--popup-enter-x:4px] in-data-side=left:[--popup-enter-y:0px]",
  "data-side=right:origin-left data-side=right:[--popup-enter-x:-4px] data-side=right:[--popup-enter-y:0px]",
  "in-data-side=right:origin-left in-data-side=right:[--popup-enter-x:-4px] in-data-side=right:[--popup-enter-y:0px]",
  "transition-[opacity,transform,scale,translate] duration-(--pp-duration-enter-normal,160ms) ease-pp-standard",
  "data-starting-style:translate-x-(--popup-enter-x) data-starting-style:translate-y-(--popup-enter-y) data-starting-style:scale-98 data-starting-style:opacity-0",
  "data-ending-style:translate-x-(--popup-enter-x) data-ending-style:translate-y-(--popup-enter-y) data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-(--pp-duration-exit-normal,120ms)",
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:scale-100",
].join(" ");

export function isDisabledRow(el: HTMLElement): boolean {
  return el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-disabled");
}

function canScroll(overflow: string, delta: number, at: number, size: number, view: number) {
  if (!delta || (overflow !== "auto" && overflow !== "scroll")) return false;
  return delta < 0 ? at > 0 : Math.ceil(at + view) < size;
}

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
    ) {
      return node;
    }
  }
  return null;
}

export interface PopupShieldProps {
  /**
   * Whether the popup is currently open and the shield should be mounted.
   * @zh 浮层是否处于打开状态；为 true 时挂载护盾层。
   */
  open: boolean;
  /**
   * Optional anchor element ref to cut an interactive hole out of the shield.
   * @zh 可选锚点元素引用；设置后将在护盾层对应区域抠洞以保持交互。
   */
  anchor?: RefObject<Element | null>;
}

export function PopupShield({ open, anchor }: PopupShieldProps) {
  const [shield, setShield] = useState<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = anchor?.current;
    if (!shield || !el) {
      shield?.style.removeProperty("clip-path");
      return;
    }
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
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(cut) : null;
    observer?.observe(el);
    observer?.observe(document.body);
    window.addEventListener("scroll", cut, true);
    window.addEventListener("resize", cut);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", cut, true);
      window.removeEventListener("resize", cut);
      shield.style.removeProperty("clip-path");
    };
  }, [shield, anchor]);

  useEffect(() => {
    if (!shield) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || typeof document.elementsFromPoint !== "function") return;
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

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    createElement("div", {
      ref: setShield,
      "aria-hidden": true,
      "data-slot": "popup-shield",
      className: "pointer-events-auto fixed inset-0 z-[calc(var(--pp-z-popover,60)-1)]",
      onContextMenu: (e: MouseEvent) => e.preventDefault(),
    }),
    document.body
  );
}
