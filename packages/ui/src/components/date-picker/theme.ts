import { tv } from "../../lib/tv";

export type DatePickerSlot = "trigger" | "popup" | "header" | "navButton" | "grid" | "day";

export const datePickerVariants = tv({
  slots: {
    trigger:
      "inline-flex h-9 min-w-48 items-center justify-between gap-2 rounded-pp-sm border border-pp-border-normal bg-pp-bg-container px-3 text-pp-md text-pp-text-main transition-colors hover:border-pp-border-main focus-visible:border-pp-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-pp-focus-ring/25 disabled:cursor-not-allowed disabled:bg-pp-fill-disable disabled:text-pp-text-disable",
    popup:
      "w-72 rounded-pp-lg border border-pp-border-disable bg-pp-bg-elevated p-3 text-pp-text-main shadow-pp-lg outline-none",
    header: "mb-2 flex items-center justify-between text-pp-md font-medium text-pp-text-main",
    navButton:
      "inline-flex size-7 items-center justify-center rounded-pp-xs text-pp-text-normal transition-colors hover:bg-pp-fill-hover hover:text-pp-text-main",
    grid: "grid grid-cols-7 gap-1 text-center",
    day: "inline-flex size-8 items-center justify-center rounded-pp-xs text-pp-sm text-pp-text-main transition-colors hover:bg-pp-fill-hover data-selected:bg-pp-primary data-selected:text-pp-text-on-primary data-selected:hover:bg-pp-primary",
  },
});
