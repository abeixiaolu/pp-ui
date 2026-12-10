import { act } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { vi } from "vite-plus/test";

export function ensurePointerEvent() {
  if (typeof window.PointerEvent === "function") return;
  class PointerEventPolyfill extends MouseEvent {}
  Object.defineProperty(window, "PointerEvent", {
    configurable: true,
    value: PointerEventPolyfill,
  });
}

export const ROW = { top: 4, left: 4, width: 200, height: 32, gap: 2 };

export function rowTop(index: number): number {
  return ROW.top + index * (ROW.height + ROW.gap);
}

export function rowTransform(index: number): string {
  return `translate3d(${ROW.left}px, ${rowTop(index)}px, 0)`;
}

function rowIndex(el: HTMLElement): number {
  const rows = el.parentElement?.querySelectorAll(':scope > [role="option"]');
  return rows ? Array.from(rows).indexOf(el) : -1;
}

function isRow(el: HTMLElement): boolean {
  return el.getAttribute("role") === "option";
}

function isSurface(el: HTMLElement): boolean {
  return (el.getAttribute("data-slot") ?? "").endsWith("-popup");
}

type BoxKey = "offsetTop" | "offsetLeft" | "offsetWidth" | "offsetHeight";

export function mockRowLayout(options: { surfaceHeight?: number; rowHeight?: number } = {}) {
  const proto = HTMLElement.prototype;
  const keys: BoxKey[] = ["offsetTop", "offsetLeft", "offsetWidth", "offsetHeight"];
  const saved = keys.map((key) => [key, Object.getOwnPropertyDescriptor(proto, key)] as const);
  const rowHeight = options.rowHeight ?? ROW.height;

  const box: Record<BoxKey, (el: HTMLElement) => number> = {
    offsetTop: (el) => (isRow(el) ? ROW.top + rowIndex(el) * (rowHeight + ROW.gap) : 0),
    offsetLeft: (el) => (isRow(el) ? ROW.left : 0),
    offsetWidth: (el) => (isRow(el) ? ROW.width : 0),
    offsetHeight: (el) =>
      isRow(el) ? rowHeight : isSurface(el) ? (options.surfaceHeight ?? 0) : 0,
  };
  for (const key of keys) {
    Object.defineProperty(proto, key, {
      configurable: true,
      get(this: HTMLElement) {
        return box[key](this);
      },
    });
  }

  return () => {
    for (const [key, desc] of saved) {
      if (desc) Object.defineProperty(proto, key, desc);
    }
  };
}

export async function settle(ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 16) {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 16)));
  }
}

export function useFakeMotionTimers() {
  vi.useFakeTimers();
  MotionGlobalConfig.skipAnimations = true;
}

export function useRealMotionTimers() {
  if (vi.isFakeTimers()) vi.runOnlyPendingTimers();
  vi.useRealTimers();
  MotionGlobalConfig.skipAnimations = false;
}
