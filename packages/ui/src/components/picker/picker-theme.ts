import { tv } from "../../lib/tv";

export const pickerListTheme = tv({
  slots: {
    popup: [
      "flex max-h-80 flex-col overflow-hidden rounded-pp-lg border border-solid border-edge-normal bg-elevated shadow-pp-lg outline-none",
    ],
    header: "border-b border-solid border-separate-line px-3 py-2 text-pp-sm text-normal",
    search: "flex items-center gap-2 border-b border-solid border-separate-line px-3 py-2",
    searchInput:
      "w-full min-w-0 bg-transparent text-pp-md text-main outline-none placeholder:text-assist pointer-coarse:text-[16px]",
    actions:
      "flex items-center justify-between border-b border-solid border-separate-line px-3 py-1.5 text-pp-sm",
    actionSelectAll:
      "cursor-pointer font-medium text-primary transition-colors duration-100 hover:text-primary-hover disabled:cursor-not-allowed disabled:text-disable",
    actionClearAll:
      "cursor-pointer text-assist transition-colors duration-100 hover:text-main disabled:cursor-not-allowed disabled:text-disable",
    loading: "flex items-center justify-center gap-2 text-pp-sm text-assist",
    empty: "text-center text-pp-sm text-assist",
    scrollArea: "flex min-h-0 w-full flex-1 flex-col",
    scrollViewport: "min-h-0 flex-1",
    list: "group/picker-list relative flex flex-1 flex-col gap-0.5 p-1 outline-none",
    group: "flex flex-col gap-0.5 py-1 first:pt-0",
    groupLabel: "px-2.5 py-1 text-pp-sm font-medium text-assist",
    hoverHighlight: "rounded-pp-xs bg-fill-hover",
    footer: "border-t border-solid border-separate-line px-3 py-2 text-pp-sm text-assist",
    loadMore: "flex items-center justify-center gap-2 px-3 py-2 text-pp-sm text-assist",
  },
  variants: {
    size: {
      lg: {},
      md: {},
      sm: {},
    },
    matchTriggerWidth: {
      true: {
        popup: "w-(--anchor-width)",
      },
      false: {
        popup: "w-max min-w-(--anchor-width) max-w-(--available-width)",
      },
    },
  },
  defaultVariants: {
    size: "md",
    matchTriggerWidth: true,
  },
});
