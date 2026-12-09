import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { spring } from "../../lib/springs";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useChipRowHeight(padY: number) {
  const height = useMotionValue<number | "auto">("auto");
  const reduceMotion = useReducedMotion();
  const roRef = useRef<ResizeObserver | null>(null);
  const padRef = useRef(padY);
  const reduceRef = useRef(reduceMotion);

  useIsoLayoutEffect(() => {
    padRef.current = padY;
  });

  useIsoLayoutEffect(() => {
    reduceRef.current = reduceMotion;
  });

  const measure = useCallback(
    (el: HTMLDivElement | null) => {
      roRef.current?.disconnect();
      roRef.current = null;
      if (!el) return;

      const read = () => {
        if (el.offsetHeight <= 0) return;
        const target = el.offsetHeight + padRef.current;
        const current = height.get();
        if (current === "auto") {
          height.set(target);
          return;
        }
        if (current === target) return;
        if (reduceRef.current) {
          height.set(target);
          return;
        }
        animate(height, target, spring.fast);
      };

      read();
      if (typeof ResizeObserver === "undefined") return;

      const ro = new ResizeObserver(read);
      ro.observe(el);
      roRef.current = ro;
    },
    [height]
  );

  return { measure, height };
}
