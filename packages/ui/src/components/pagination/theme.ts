import { tv } from "../../lib/tv";

export type PaginationSlot = "root" | "list" | "item" | "ellipsis";

export const paginationVariants = tv({
  slots: {
    root: "flex items-center justify-center",
    list: "flex items-center gap-1",
    item: [
      "inline-flex items-center justify-center font-medium tabular-nums text-normal",
      "transition-colors duration-150 ease-pp-standard",
      "hover:bg-fill-hover hover:text-main",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "disabled:pointer-events-none disabled:opacity-40",
      "data-active:bg-primary data-active:text-white data-active:hover:bg-primary",
    ],
    ellipsis: "inline-flex items-center justify-center text-assist select-none",
  },
  variants: {
    size: {
      sm: {
        item: "h-7 min-w-7 rounded-pp-xs px-2 text-pp-sm",
        ellipsis: "h-7 w-7 text-pp-sm",
      },
      md: {
        item: "h-8 min-w-8 rounded-pp-sm px-2.5 text-pp-sm",
        ellipsis: "h-8 w-8 text-pp-sm",
      },
      lg: {
        item: "h-10 min-w-10 rounded-pp-md px-3 text-pp-md",
        ellipsis: "h-10 w-10 text-pp-md",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});
