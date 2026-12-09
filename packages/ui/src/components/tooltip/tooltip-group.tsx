import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

export interface TooltipGroupRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TooltipGroupStore {
  getPrevRect: () => TooltipGroupRect | null;
  setPrevRect: (rect: TooltipGroupRect | null) => void;
}

export const TooltipAmbientContext = createContext(false);

const TooltipGroupStoreContext = createContext<TooltipGroupStore | null>(null);

function createTooltipGroupStore(): TooltipGroupStore {
  let prevRect: TooltipGroupRect | null = null;
  return {
    getPrevRect: () => prevRect,
    setPrevRect: (rect) => {
      prevRect = rect;
    },
  };
}

export function toTooltipGroupRect(el: HTMLElement): TooltipGroupRect {
  const rect = el.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

export function playTooltipGroupFlip(
  el: HTMLElement,
  prev: TooltipGroupRect,
  next: TooltipGroupRect
): boolean {
  const dx = prev.left + prev.width / 2 - (next.left + next.width / 2);
  const dy = prev.top + prev.height / 2 - (next.top + next.height / 2);
  if (Math.abs(dx) <= 0.5 && Math.abs(dy) <= 0.5) return false;
  if (prefersReducedMotion()) return false;

  el.getAnimations?.().forEach((animation) => animation.cancel());
  el.animate(
    [
      { transform: `translate(${dx}px, ${dy}px)`, opacity: 1 },
      { transform: "translate(0px, 0px)", opacity: 1 },
    ],
    {
      duration: 120,
      easing: "cubic-bezier(0.2, 0, 0, 1)",
      fill: "none",
    }
  );
  return true;
}

export function captureTooltipGroupFlip(el: HTMLElement, store: TooltipGroupStore) {
  const prev = store.getPrevRect();
  const next = toTooltipGroupRect(el);
  if (el.hasAttribute("data-instant") && prev) {
    playTooltipGroupFlip(el, prev, next);
  }
  store.setPrevRect(next);
}

export interface TooltipGroupProps {
  children: ReactNode;
  /**
   * Wait time in milliseconds before opening the first tooltip on hover.
   * @zh 悬停后打开首个提示气泡的延迟时间（毫秒）。
   * @default 200
   */
  delay?: number;
  /**
   * Wait time in milliseconds before closing a tooltip after leaving.
   * @zh 移出后关闭提示气泡的延迟时间（毫秒）。
   * @default 0
   */
  closeDelay?: number;
  /**
   * Window in milliseconds during which moving to an adjacent tooltip opens it instantly.
   * @zh 切换至相邻提示气泡时跳过延迟的时间窗口（毫秒）。
   * @default 300
   */
  timeout?: number;
}

export function TooltipGroup({
  children,
  delay = 200,
  closeDelay = 0,
  timeout = 300,
}: TooltipGroupProps) {
  const [store] = useState(createTooltipGroupStore);

  return (
    <TooltipGroupStoreContext.Provider value={store}>
      <TooltipAmbientContext.Provider value={true}>
        <TooltipPrimitive.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
          {children}
        </TooltipPrimitive.Provider>
      </TooltipAmbientContext.Provider>
    </TooltipGroupStoreContext.Provider>
  );
}

TooltipGroup.displayName = "TooltipGroup";

export function useTooltipGroupStore(): TooltipGroupStore | null {
  return useContext(TooltipGroupStoreContext);
}
