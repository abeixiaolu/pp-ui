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
    list: "group/select-list relative flex flex-1 flex-col gap-0.5 p-1 outline-none",
    group: "flex flex-col gap-0.5 py-1 first:pt-0",
    groupLabel: "px-2.5 py-1 text-pp-sm font-medium text-assist",
    option: [
      "relative z-1 flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-pp-xs text-left font-normal text-main outline-none",
      "transition-colors duration-100 ease-pp-standard",
      "data-highlighted:bg-fill-normal group-data-pointer-hover/select-list:data-highlighted:bg-transparent",
      "data-selected:font-medium data-selected:text-primary",
      "data-disabled:cursor-not-allowed data-disabled:text-disable",
    ],
    optionLeading: "flex min-w-0 flex-1 items-center gap-2",
    optionLeadingFit: "flex shrink-0 items-center gap-2",
    optionIcon: "inline-flex shrink-0 items-center [&>svg]:size-4",
    optionBody: "flex min-w-0 flex-1 flex-col",
    optionBodyFit: "flex shrink-0 flex-col",
    optionLabel: "truncate",
    optionLabelFit: "whitespace-nowrap",
    optionDescription: "truncate text-pp-sm font-normal text-assist",
    optionDescriptionFit: "whitespace-nowrap text-pp-sm font-normal text-assist",
    optionTrailing: "inline-flex shrink-0 items-center gap-2",
    optionMeta: "text-pp-sm font-normal text-assist tabular-nums",
    indicator: "inline-flex items-center",
    footer: "border-t border-solid border-separate-line px-3 py-2 text-pp-sm text-assist",
    loadMore: "flex items-center justify-center gap-2 px-3 py-2 text-pp-sm text-assist",
    selectionFill: [
      "pointer-events-none absolute top-0 left-0 z-0 rounded-pp-xs bg-primary-bg",
      "transition-[transform,width,height,opacity] duration-(--pp-duration-enter-fast,120ms)",
      "ease-(--pp-ease-spring-fast,cubic-bezier(0.2,0,0,1)) motion-reduce:transition-opacity",
    ],
    hoverHighlight: "rounded-pp-xs bg-fill-hover",
    tag: "inline-flex max-w-full items-center gap-0.5 rounded-pp-xs bg-fill-normal font-normal text-main data-disabled:text-disable",
    tagLabel: "truncate",
    tagRemove: [
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pp-xs text-assist outline-none",
      "transition-colors duration-100 ease-pp-standard",
      "hover:bg-fill-active hover:text-main active:bg-fill-active",
      "focus-visible:ring-2 focus-visible:ring-focus",
      "before:absolute before:-inset-0.5",
    ],
    tagOverflow:
      "inline-flex max-w-full items-center gap-0.5 rounded-pp-xs bg-fill-normal font-normal text-main data-disabled:text-disable",
  },
  variants: {
    size: {
      lg: {
        option: "min-h-11 px-3 py-2 text-pp-lg",
        tag: "h-7 pl-2 pr-0.5 text-pp-sm",
        tagOverflow: "h-7 pl-2 pr-0.5 text-pp-sm",
        tagRemove: "size-6",
      },
      md: {
        option: "min-h-9 px-2.5 py-1.5 text-pp-md",
        tag: "h-6 pl-2 pr-0.5 text-pp-sm",
        tagOverflow: "h-6 pl-2 pr-0.5 text-pp-sm",
        tagRemove: "size-5",
      },
      sm: {
        option: "min-h-8 px-2 py-1 text-pp-sm",
        tag: "h-5 pl-1.5 pr-0.5 text-pp-body-compact",
        tagOverflow: "h-5 pl-1.5 pr-0.5 text-pp-body-compact",
        tagRemove: "size-4",
      },
    },
    matchTriggerWidth: {
      true: {
        popup: "w-(--anchor-width)",
      },
      false: {
        popup: "w-max min-w-(--anchor-width) max-w-(--available-width)",
        option: "w-max min-w-full",
      },
    },
  },
  defaultVariants: {
    size: "md",
    matchTriggerWidth: true,
  },
});
