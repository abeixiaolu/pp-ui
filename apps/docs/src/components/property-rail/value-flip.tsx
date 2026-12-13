"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@palmpay/ui";

type FlipDirection = "up" | "down";

/**
 * 快捷键改值时的纵向滚动切换：旧值滑出并轻微模糊，新值从反方向滑入。
 * 连续快速切换时直接吸附到最新值，不排队动画。
 */
export function ValueFlip({
  valueKey,
  direction = "up",
  className,
  children,
}: {
  valueKey: string;
  direction?: FlipDirection;
  className?: string;
  children: ReactNode;
}) {
  const [display, setDisplay] = useState(children);
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const pendingRef = useRef<ReactNode | null>(null);
  const animatingRef = useRef(false);
  const keyRef = useRef(valueKey);

  useEffect(() => {
    if (valueKey === keyRef.current) {
      setDisplay(children);
      return;
    }
    keyRef.current = valueKey;

    if (animatingRef.current) {
      pendingRef.current = children;
      setDisplay(children);
      setPhase("idle");
      animatingRef.current = false;
      return;
    }

    animatingRef.current = true;
    pendingRef.current = children;
    setPhase("out");
  }, [valueKey, children]);

  useEffect(() => {
    if (phase !== "out") return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(
      () => {
        setDisplay(pendingRef.current);
        setPhase(reduce ? "idle" : "in");
        if (reduce) animatingRef.current = false;
      },
      reduce ? 0 : 80
    );
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "in") return;
    const t = window.setTimeout(() => {
      setPhase("idle");
      animatingRef.current = false;
    }, 160);
    return () => window.clearTimeout(t);
  }, [phase]);

  const outY = direction === "up" ? "-40%" : "40%";

  return (
    <span
      className={cn("relative inline-flex min-w-0 items-center gap-1.5 overflow-hidden", className)}
      style={
        phase === "out"
          ? {
              transform: `translateY(${outY})`,
              opacity: 0,
              filter: "blur(2px)",
              transition:
                "transform 80ms var(--text-swap-ease, ease-out), opacity 80ms linear, filter 80ms linear",
            }
          : undefined
      }
    >
      <span
        key={phase === "in" || phase === "idle" ? valueKey : `out-${valueKey}`}
        className="inline-flex min-w-0 items-center gap-1.5 truncate"
        style={
          phase === "in"
            ? {
                animation: `rail-value-in-${direction} 160ms cubic-bezier(0.22, 1, 0.36, 1)`,
              }
            : undefined
        }
      >
        {display}
      </span>
    </span>
  );
}

/** KeyCap 短促按压缩放（约 80ms） */
export function useKeyCapPulse() {
  const [pulsing, setPulsing] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pulse = () => {
    setPulsing(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPulsing(false), 80);
  };

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  return { pulsing, pulse };
}
