import { AnimatePresence, motion } from "motion/react";
import { cornerDelay, mergeSpring, type SelBlock } from "../hooks/use-merge-split";
import { spring } from "./springs";

export interface SelectionBackgroundsProps {
  /** useMergeSplitBlocks 产出的选中底块 */
  blocks: SelBlock[];
  /** 边缘使用 fast 弹簧，用于跟随指针拖选 */
  fast?: boolean;
}

export function SelectionBackgrounds({ blocks, fast = false }: SelectionBackgroundsProps) {
  const edge = fast ? spring.fast : mergeSpring;
  return (
    <AnimatePresence>
      {blocks.map((b) => {
        const corner = b.delayCorners
          ? { ...edge, delay: fast ? 0 : (b.cornerDelay ?? cornerDelay) }
          : edge;
        const opacity = b.opacity ?? 1;
        return (
          <motion.div
            key={b.key}
            aria-hidden
            data-slot="selection-fill"
            className="pointer-events-none absolute bg-fill-active"
            initial={
              b.enterFrom
                ? {
                    opacity,
                    top: b.enterFrom.top,
                    left: b.left,
                    width: b.width,
                    height: b.enterFrom.height,
                    borderTopLeftRadius: b.enterFrom.radii[0],
                    borderTopRightRadius: b.enterFrom.radii[1],
                    borderBottomRightRadius: b.enterFrom.radii[2],
                    borderBottomLeftRadius: b.enterFrom.radii[3],
                  }
                : false
            }
            animate={{
              top: b.top,
              left: b.left,
              width: b.width,
              height: b.height,
              borderTopLeftRadius: b.radii[0],
              borderTopRightRadius: b.radii[1],
              borderBottomRightRadius: b.radii[2],
              borderBottomLeftRadius: b.radii[3],
              opacity,
            }}
            exit={{
              opacity: 0,
              transition: b.exitInstant ? { duration: 0 } : mergeSpring.exit,
            }}
            transition={
              b.instant
                ? { duration: 0 }
                : {
                    ...edge,
                    borderTopLeftRadius: corner,
                    borderTopRightRadius: corner,
                    borderBottomRightRadius: corner,
                    borderBottomLeftRadius: corner,
                    opacity: { duration: 0.08 },
                  }
            }
          />
        );
      })}
    </AnimatePresence>
  );
}
