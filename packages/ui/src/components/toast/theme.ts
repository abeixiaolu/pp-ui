import { tv } from "../../lib/tv";

export const toastViewportVariants = tv({
  base: "pointer-events-none fixed z-(--pp-z-tooltip) flex max-w-[calc(100vw-2rem)] flex-col gap-2 outline-none",
  variants: {
    position: {
      "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
      "bottom-right": "right-4 bottom-4 items-end",
      "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
      "top-right": "top-4 right-4 items-end",
    },
  },
  defaultVariants: {
    position: "bottom-center",
  },
});

export const toastVariants = tv({
  base: [
    "pointer-events-auto relative w-full min-w-64 max-w-md rounded-pp-lg select-none",
    "transition-[opacity,transform,scale,translate] duration-(--pp-duration-enter-normal,160ms) ease-pp-spring-moderate",
    "data-starting-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:scale-96",
    "data-ending-style:opacity-0 data-ending-style:translate-y-1 data-ending-style:scale-96 data-ending-style:duration-(--pp-duration-exit-normal,120ms)",
    "data-limited:pointer-events-none data-limited:opacity-0",
    "motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:scale-100",
  ],
  variants: {
    tone: {
      default: "",
      success: "",
      warning: "",
      error: "",
      info: "",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export const toastIconVariants = tv({
  base: "mt-0.5 shrink-0",
  variants: {
    tone: {
      success: "text-success",
      warning: "text-warning",
      error: "text-error",
      info: "text-info",
    },
  },
});

export const actionBtnClass =
  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-pp-sm border border-edge-normal bg-fill-normal px-2.5 py-1 text-pp-sm font-medium text-main transition-colors duration-(--pp-duration-enter-fast,120ms) ease-pp-standard hover:bg-fill-hover active:bg-fill-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";

export const closeBtnClass =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-pp-sm text-icon transition-colors duration-(--pp-duration-enter-fast,120ms) ease-pp-standard hover:bg-fill-hover hover:text-main active:bg-fill-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";
