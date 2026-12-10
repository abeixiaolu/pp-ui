import { tv } from "../../lib/tv";

export type PaginationSlot = "root" | "list" | "item" | "ellipsis";

export const paginationVariants = tv({
  slots: {
    root: "flex items-center justify-center",
    list: "flex items-center gap-1",
    item: "inline-flex h-8 min-w-8 items-center justify-center rounded-pp-sm px-2.5 text-pp-sm font-medium text-pp-text-normal transition-colors duration-150 hover:bg-pp-fill-hover hover:text-pp-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pp-focus-ring disabled:pointer-events-none disabled:opacity-40 data-active:bg-pp-primary data-active:text-pp-text-on-primary data-active:hover:bg-pp-primary",
    ellipsis: "inline-flex h-8 w-8 items-center justify-center text-pp-sm text-pp-text-assist",
  },
});
