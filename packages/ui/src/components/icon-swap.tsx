"use client";

import { motion, useReducedMotion } from "../lib/motion";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { spring } from "../lib/springs";

const SHOWN = { opacity: 1, scale: 1, filter: "blur(0px)" };
const HIDDEN = { opacity: 0, scale: 0.6, filter: "blur(4px)" };
const ENTER = { type: "tween" as const, duration: spring.fast.duration, ease: "easeOut" as const };
const LEAVE = { type: "tween" as const, ...spring.fast.exit, ease: "easeIn" as const };

export interface IconSwapProps {
  /** 是否展示 B 槽（如 loading / copied）。 */
  active: boolean;
  /** A 态图标（默认态）。 */
  a: ReactNode;
  /** B 态图标（激活态）。 */
  b: ReactNode;
  /** 槽位边长类名，如 `size-4`。 */
  className?: string;
}

/**
 * 同槽位双图标交叉过渡：入场 `spring.fast.duration`（easeOut），
 * 离场 `spring.fast.exit`（easeIn），附带 blur(4px) 与 scale(0.6)。
 * 减弱动效时直接切换、无过渡。
 */
export function IconSwap({ active, a, b, className }: IconSwapProps) {
  const reduceMotion = useReducedMotion() ?? false;

  if (reduceMotion) {
    return (
      <span className={cn("inline-grid place-items-center", className)}>
        <span className="col-start-1 row-start-1 flex" aria-hidden={active || undefined}>
          {active ? null : a}
        </span>
        <span className="col-start-1 row-start-1 flex" aria-hidden={!active || undefined}>
          {active ? b : null}
        </span>
      </span>
    );
  }

  return (
    <span className={cn("inline-grid place-items-center", className)}>
      <motion.span
        className="col-start-1 row-start-1 flex"
        initial={false}
        animate={active ? HIDDEN : SHOWN}
        transition={active ? LEAVE : ENTER}
        aria-hidden={active || undefined}
      >
        {a}
      </motion.span>
      <motion.span
        className="col-start-1 row-start-1 flex"
        initial={false}
        animate={active ? SHOWN : HIDDEN}
        transition={active ? ENTER : LEAVE}
        aria-hidden={!active || undefined}
      >
        {b}
      </motion.span>
    </span>
  );
}
