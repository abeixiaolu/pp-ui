import { tv } from "../../lib/tv";

export type EmptySlot = "root" | "icon" | "title" | "description" | "action";

export const emptyVariants = tv({
  slots: {
    root: "flex flex-col items-center justify-center rounded-pp-lg border border-dashed border-pp-border-normal bg-pp-bg-container px-6 py-10 text-center",
    icon: "mb-3 flex size-11 items-center justify-center rounded-full bg-pp-fill-normal text-pp-icon",
    title: "text-pp-md font-medium text-pp-text-main",
    description: "mt-1 max-w-sm text-pp-sm text-pp-text-assist",
    action: "mt-4",
  },
});
