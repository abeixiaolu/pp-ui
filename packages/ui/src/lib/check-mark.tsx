import { AnimatePresence, motion } from "motion/react";

export interface CheckMarkProps {
  /** 是否处于勾选态 */
  checked: boolean;
  /** 写入 svg 的 data-slot */
  slot: string;
}

export function CheckMark({ checked, slot }: CheckMarkProps) {
  return (
    <AnimatePresence initial={false}>
      {checked ? (
        <motion.svg
          key="check"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          data-slot={slot}
          className="size-full stroke-current stroke-2"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1 }}
        >
          <motion.path
            d="M3.5 8.5L6.5 11.5L12.5 4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, transition: { duration: 0.08, ease: "easeOut" } }}
            exit={{ pathLength: 0, transition: { duration: 0.04, ease: "easeIn" } }}
          />
        </motion.svg>
      ) : null}
    </AnimatePresence>
  );
}
