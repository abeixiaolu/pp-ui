import { tv } from "../../lib/tv";

export type DatePickerSlot =
  | "trigger"
  | "popup"
  | "header"
  | "navButton"
  | "grid"
  | "day"
  | "footer";

export const datePickerVariants = tv({
  slots: {
    trigger: [
      "inline-flex min-w-48 items-center justify-between gap-2 border border-solid font-normal text-main outline-none",
      "transition-colors duration-100 ease-pp-standard",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "disabled:cursor-not-allowed disabled:text-disable",
    ],
    popup: "w-72 border border-edge-disable p-3 text-main outline-none",
    header: "mb-2 flex items-center justify-between text-pp-md font-medium tabular-nums text-main",
    navButton: [
      "inline-flex size-7 items-center justify-center rounded-pp-xs text-normal",
      "transition-colors duration-150 ease-pp-standard",
      "hover:bg-fill-hover hover:text-main",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
    ],
    grid: "grid grid-cols-7 gap-1 text-center",
    day: [
      "inline-flex size-8 items-center justify-center rounded-pp-xs text-pp-sm tabular-nums text-main",
      "transition-colors duration-150 ease-pp-standard",
      "hover:bg-fill-hover",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
      "data-selected:bg-primary data-selected:text-white data-selected:hover:bg-primary",
    ],
    footer: "mt-2 flex items-center justify-end border-t border-edge-disable pt-2",
  },
  variants: {
    variant: {
      outline: {
        trigger: [
          "border-edge-normal bg-container hover:border-primary-hover",
          "data-popup-open:border-primary",
          "disabled:border-edge-normal disabled:bg-fill-disable disabled:hover:border-edge-normal",
        ],
      },
      filled: {
        trigger: [
          "border-transparent bg-fill-normal hover:bg-fill-hover",
          "data-popup-open:border-primary data-popup-open:bg-container",
          "disabled:border-transparent disabled:bg-fill-disable disabled:hover:bg-fill-disable",
        ],
      },
      borderless: {
        trigger: [
          "border-transparent bg-transparent hover:bg-fill-hover/60",
          "data-popup-open:bg-transparent",
          "disabled:border-transparent disabled:bg-transparent disabled:hover:bg-transparent",
        ],
      },
    },
    size: {
      sm: {
        trigger: "h-8 rounded-pp-xs px-2 text-pp-sm",
      },
      md: {
        trigger: "h-10 rounded-pp-sm px-3 text-pp-md",
      },
      lg: {
        trigger: "h-12 rounded-pp-md px-4 text-pp-lg",
      },
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});
