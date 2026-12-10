import { animate, useMotionValue } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { spring } from "../../lib/springs";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useChipRowHeight(padY: number) {
  const height = useMotionValue<number | "auto">("auto");
  const roRef = useRef<ResizeObserver | null>(null);
  const padRef = useRef(padY);

  useIsoLayoutEffect(() => {
    padRef.current = padY;
  });

  const measure = useCallback(
    (el: HTMLDivElement | null) => {
      roRef.current?.disconnect();
      roRef.current = null;
      if (!el || typeof ResizeObserver === "undefined") return;
      const sync = () => {
        if (el.offsetHeight <= 0) return;
        const target = el.offsetHeight + padRef.current;
        if (height.get() === "auto") height.set(target);
        else if (height.get() !== target) animate(height, target, spring.fast);
      };
      const ro = new ResizeObserver(sync);
      ro.observe(el);
      roRef.current = ro;
    },
    [height]
  );

  return { measure, height };
}
