import { tv } from "../../lib/tv";

export const dialogContentVariants = tv({
  base: [
    "fixed top-1/2 left-1/2 z-(--pp-z-modal) w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 outline-none",
    "transition-[opacity,transform,scale] duration-(--pp-duration-enter-normal,160ms) ease-pp-spring-slow",
    "data-starting-style:opacity-0 data-starting-style:scale-96",
    "data-ending-style:opacity-0 data-ending-style:scale-96 data-ending-style:duration-(--pp-duration-exit-normal,120ms)",
    "motion-reduce:scale-100 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
  ],
  variants: {
    size: {
      sm: "max-w-md",
      md: "max-w-lg",
      lg: "max-w-2xl",
      xl: "max-w-4xl",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
