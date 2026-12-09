"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dispatch, MouseEvent, RefObject, SetStateAction } from "react";

export interface FluidHoverItemRect {
  /** 相对容器顶部的偏移量 */
  top: number;
  /** 条目高度 */
  height: number;
  /** 相对容器左侧的偏移量 */
  left: number;
  /** 条目宽度 */
  width: number;
}

export interface UseFluidHoverOptions {
  /** 最近项匹配轴向，默认 "y" */
  axis?: "x" | "y" | "xy";
  /** 判断条目是否禁用 */
  isItemDisabled?: (element: HTMLElement) => boolean;
  /** 是否在空白区域自动吸附最近条目，默认 false */
  nearest?: boolean;
  /** 是否将条目间隙点击路由到高亮项，默认 true */
  gapClick?: boolean;
}

export interface UseFluidHoverReturn {
  /** 当前高亮条目索引 */
  activeIndex: number | null;
  /** 手动设置高亮条目索引 */
  setActiveIndex: Dispatch<SetStateAction<number | null>>;
  /** 已测量的条目布局矩形列表 */
  itemRects: FluidHoverItemRect[];
  /** 所有已注册条目是否完成测量 */
  isMeasured: boolean;
  /** 指针进入会话计数 */
  session: number;
  /** 绑定到列表容器的事件处理器 */
  handlers: {
    onMouseEnter: () => void;
    onMouseMove: (e: MouseEvent) => void;
    onMouseLeave: () => void;
    onClick: (e: MouseEvent) => void;
  };
  /** 注册或注销条目元素 */
  registerItem: (index: number, element: HTMLElement | null) => void;
  /** 重新测量所有已注册条目 */
  remeasure: () => void;
}

const ACTIVATOR_SELECTOR =
  "a[href],button,[role='menuitem'],[role='menuitemradio'],[role='menuitemcheckbox'],[role='option'],[role='radio'],[role='checkbox'],[role='tab'],[role='link'],[role='button']";
const CONTROL_SELECTOR =
  "input,textarea,select,button,a,summary,[contenteditable],[role='textbox'],[role='searchbox'],[role='button']";
const MEASUREMENT_ATTEMPTS = 3;
const SEAM_PX = 4;
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const isOwnEvent = (e: { currentTarget?: EventTarget | null; target?: EventTarget | null }) =>
  !(e.currentTarget instanceof Node) ||
  !(e.target instanceof Node) ||
  e.currentTarget.contains(e.target);

const distToRect = (r: DOMRect, p: { x: number; y: number }) =>
  Math.hypot(Math.max(r.left - p.x, 0, p.x - r.right), Math.max(r.top - p.y, 0, p.y - r.bottom));

function pickNearest(
  axis: "x" | "y" | "xy",
  p: { x: number; y: number },
  rects: readonly (FluidHoverItemRect | undefined)[],
  c: HTMLElement,
  items: Map<number, HTMLElement>,
  isDisabled?: (el: HTMLElement) => boolean
): number | null {
  const cr = c.getBoundingClientRect();
  const sx = c.offsetWidth > 0 ? cr.width / c.offsetWidth : 1;
  const sy = c.offsetHeight > 0 ? cr.height / c.offsetHeight : 1;
  let closest: number | null = null;
  let best = Infinity;
  let hit: number | null = null;
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    const el = items.get(i);
    if (!r || (el && isDisabled?.(el))) continue;
    const l = cr.left + (c.clientLeft + r.left - c.scrollLeft) * sx;
    const t = cr.top + (c.clientTop + r.top - c.scrollTop) * sy;
    const w = r.width * sx;
    const h = r.height * sy;
    const horiz = axis === "x";
    const pos = horiz ? p.x : p.y;
    const start = horiz ? l : t;
    const size = horiz ? w : h;
    if (
      axis === "xy"
        ? p.x >= l && p.x <= l + w && p.y >= t && p.y <= t + h
        : pos >= start && pos <= start + size
    )
      hit = i;
    const dist =
      axis === "xy"
        ? Math.hypot(p.x - (l + w / 2), p.y - (t + h / 2))
        : Math.abs(pos - (start + size / 2));
    if (dist < best) {
      best = dist;
      closest = i;
    }
  }
  return hit ?? closest;
}

function findSeamHold(
  items: Map<number, HTMLElement>,
  active: number | null,
  p: { x: number; y: number },
  isDisabled?: (el: HTMLElement) => boolean
): number | null {
  const activeEl = active !== null ? items.get(active) : undefined;
  if (active === null || !activeEl || isDisabled?.(activeEl)) return null;
  const d = distToRect(activeEl.getBoundingClientRect(), p);
  if (d === 0 || d > SEAM_PX) return null;
  for (const [i, el] of items) {
    if (i === active || el.contains(activeEl) || activeEl.contains(el) || isDisabled?.(el))
      continue;
    const dist = distToRect(el.getBoundingClientRect(), p);
    if (dist > 0 && dist <= SEAM_PX) return active;
  }
  return null;
}

function measureRects(container: HTMLElement, items: Map<number, HTMLElement>) {
  const rects: FluidHoverItemRect[] = [];
  for (const [index, el] of items) {
    if (el.offsetParent === null && el.offsetWidth === 0 && el.offsetHeight === 0) return null;
    let top = el.offsetTop;
    let left = el.offsetLeft;
    let ancestor = el.offsetParent as HTMLElement | null;
    while (ancestor && ancestor !== container && container.contains(ancestor)) {
      top += ancestor.offsetTop + ancestor.clientTop;
      left += ancestor.offsetLeft + ancestor.clientLeft;
      ancestor = ancestor.offsetParent as HTMLElement | null;
    }
    rects[index] = { top, height: el.offsetHeight, left, width: el.offsetWidth };
  }
  return rects;
}

export function useFluidHover<T extends HTMLElement>(
  containerRef: RefObject<T | null>,
  options: UseFluidHoverOptions = {}
): UseFluidHoverReturn {
  const { axis = "y", isItemDisabled, nearest = false, gapClick = true } = options;
  const itemsRef = useRef(new Map<number, HTMLElement>());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeIndexRef = useRef<number | null>(null);
  const [itemRects, setItemRects] = useState<FluidHoverItemRect[]>([]);
  const itemRectsRef = useRef<FluidHoverItemRect[]>([]);
  const [isMeasured, setIsMeasured] = useState(false);
  const [session, setSession] = useState(0);
  const sessionRef = useRef(0);
  const sessionPendingRef = useRef(false);
  const rafRef = useRef<{ move: number | null; measure: number | null }>({
    move: null,
    measure: null,
  });
  const itemRoRef = useRef<ResizeObserver | null>(null);

  useIsoLayoutEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const scheduleMeasurement = useCallback(
    (attempts: number) => {
      const attempt = (left: number) => {
        if (rafRef.current.measure !== null) cancelAnimationFrame(rafRef.current.measure);
        rafRef.current.measure = requestAnimationFrame(() => {
          rafRef.current.measure = null;
          const rects = containerRef.current
            ? measureRects(containerRef.current, itemsRef.current)
            : null;
          if (!rects) {
            if (left > 1) attempt(left - 1);
            return;
          }
          const prev = itemRectsRef.current;
          const changed =
            prev.length !== rects.length ||
            rects.some(
              (r, i) =>
                prev[i] !== r &&
                (!prev[i] ||
                  !r ||
                  prev[i].top !== r.top ||
                  prev[i].left !== r.left ||
                  prev[i].width !== r.width ||
                  prev[i].height !== r.height)
            );
          if (changed) {
            itemRectsRef.current = rects;
            setItemRects(rects);
          }
          setIsMeasured(true);
        });
      };
      attempt(attempts);
    },
    [containerRef]
  );

  const remeasure = useCallback(() => {
    setIsMeasured(false);
    scheduleMeasurement(MEASUREMENT_ATTEMPTS);
  }, [scheduleMeasurement]);

  const registerItem = useCallback(
    (index: number, element: HTMLElement | null) => {
      if (element) {
        itemsRef.current.set(index, element);
        if (itemRoRef.current === null && typeof ResizeObserver !== "undefined") {
          itemRoRef.current = new ResizeObserver(() => scheduleMeasurement(MEASUREMENT_ATTEMPTS));
        }
        itemRoRef.current?.observe(element);
      } else {
        const prev = itemsRef.current.get(index);
        if (prev) itemRoRef.current?.unobserve(prev);
        itemsRef.current.delete(index);
        if (index === activeIndexRef.current) {
          setActiveIndex((cur) => (cur === index && !itemsRef.current.has(index) ? null : cur));
        }
      }
      remeasure();
    },
    [remeasure, scheduleMeasurement]
  );

  const onMouseEnter = useCallback(() => {
    sessionPendingRef.current = true;
  }, []);

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isOwnEvent(e)) return;
      const point = { x: e.clientX, y: e.clientY };
      const target = e.target as Node;
      if (rafRef.current.move !== null) cancelAnimationFrame(rafRef.current.move);
      rafRef.current.move = requestAnimationFrame(() => {
        rafRef.current.move = null;
        const container = containerRef.current;
        if (!container) return;
        let next: number | null = null;
        if (nearest) {
          next = pickNearest(
            axis,
            point,
            itemRectsRef.current,
            container,
            itemsRef.current,
            isItemDisabled
          );
        } else {
          let hit: HTMLElement | null = null;
          for (const [i, el] of itemsRef.current) {
            if (!el.contains(target) || isItemDisabled?.(el)) continue;
            if (!hit || hit.contains(el)) {
              hit = el;
              next = i;
            }
          }
          const held = findSeamHold(
            itemsRef.current,
            activeIndexRef.current,
            point,
            isItemDisabled
          );
          const heldEl = held !== null ? itemsRef.current.get(held) : undefined;
          if (held !== null && held !== next && (!hit || (heldEl && hit.contains(heldEl))))
            next = held;
        }
        if (sessionPendingRef.current && next !== activeIndexRef.current) {
          sessionPendingRef.current = false;
          if (next !== null) {
            sessionRef.current += 1;
            setSession(sessionRef.current);
          }
        } else if (next !== null && next === activeIndexRef.current) {
          sessionPendingRef.current = false;
        }
        if (next === null) sessionPendingRef.current = true;
        setActiveIndex(next);
      });
    },
    [axis, containerRef, isItemDisabled, nearest]
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current.move !== null) cancelAnimationFrame(rafRef.current.move);
    rafRef.current.move = null;
    sessionPendingRef.current = true;
    setActiveIndex(null);
  }, []);

  const onClick = useCallback(
    (e: MouseEvent) => {
      if (!gapClick) return;
      const target = e.target as Node | null;
      if (!target || !target.isConnected || !isOwnEvent(e)) return;
      for (const el of itemsRef.current.values()) if (el.contains(target)) return;
      if ((target as Element).closest?.(CONTROL_SELECTOR)) return;
      const index = nearest
        ? activeIndexRef.current
        : findSeamHold(
            itemsRef.current,
            activeIndexRef.current,
            { x: e.clientX, y: e.clientY },
            isItemDisabled
          );
      const el = index !== null ? itemsRef.current.get(index) : undefined;
      if (!el || isItemDisabled?.(el)) return;
      (el.matches(ACTIVATOR_SELECTOR) || el.hasAttribute("tabindex")
        ? el
        : (el.querySelector<HTMLElement>(ACTIVATOR_SELECTOR) ?? el)
      ).click();
    },
    [gapClick, isItemDisabled, nearest]
  );

  useEffect(() => {
    const container = containerRef.current;
    const raf = rafRef.current;
    const ro =
      container && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => scheduleMeasurement(MEASUREMENT_ATTEMPTS))
        : null;
    if (container && ro) ro.observe(container);
    return () => {
      ro?.disconnect();
      if (raf.move !== null) cancelAnimationFrame(raf.move);
      if (raf.measure !== null) cancelAnimationFrame(raf.measure);
      itemRoRef.current?.disconnect();
      itemRoRef.current = null;
    };
  }, [containerRef, scheduleMeasurement]);

  return {
    activeIndex,
    setActiveIndex,
    itemRects,
    isMeasured,
    session,
    registerItem,
    remeasure,
    handlers: { onMouseEnter, onMouseMove, onMouseLeave, onClick },
  };
}

export function useRegisterFluidHoverItem(
  registerItem: ((index: number, element: HTMLElement | null) => void) | undefined,
  index: number | undefined,
  ref: RefObject<HTMLElement | null>
) {
  useIsoLayoutEffect(() => {
    if (!registerItem || index === undefined) return;
    registerItem(index, ref.current);
    return () => registerItem(index, null);
  }, [index, registerItem, ref]);
}
