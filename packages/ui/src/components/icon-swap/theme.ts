import { tv } from "../../lib/tv";

export const iconSwapSlotVariants = tv({
  base: [
    "col-start-1 row-start-1 inline-flex items-center justify-center",
    "transition-[opacity,transform,scale,filter] ease-pp-standard",
    "motion-reduce:scale-100 motion-reduce:blur-none",
  ],
  variants: {
    visible: {
      true: "opacity-100 scale-100 blur-none duration-(--pp-duration-enter-fast,120ms)",
      false:
        "pointer-events-none opacity-0 scale-75 blur-[4px] duration-(--pp-duration-exit-fast,80ms)",
    },
  },
  defaultVariants: {
    visible: false,
  },
});
