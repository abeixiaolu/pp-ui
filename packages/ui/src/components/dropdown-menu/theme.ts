import { tv } from "../../lib/tv";

export type DropdownMenuSlot = "popup" | "item" | "separator" | "label";

export const dropdownMenuVariants = tv({
  slots: {
    popup: "min-w-44 border border-edge-normal p-1.5 text-main outline-none",
    item: "relative z-1 flex cursor-pointer items-center gap-2 px-2.5 py-1.5 text-pp-md text-main outline-none select-none transition-colors data-highlighted:bg-fill-hover data-disabled:pointer-events-none data-disabled:text-disable",
    separator: "my-1 h-px bg-separate-line",
    label: "px-2.5 py-1 text-pp-sm font-medium text-assist",
  },
});
