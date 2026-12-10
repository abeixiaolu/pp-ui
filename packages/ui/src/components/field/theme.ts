import { tv } from "../../lib/tv";

export type FieldSlot = "root" | "label" | "description" | "error";

export const fieldVariants = tv({
  slots: {
    root: "flex flex-col gap-1.5",
    label: "text-pp-md font-medium text-pp-text-main data-disabled:text-pp-text-disable",
    description: "text-pp-sm text-pp-text-assist",
    error: "text-pp-sm text-pp-error",
  },
});
