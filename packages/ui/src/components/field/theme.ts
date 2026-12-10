import { tv } from "../../lib/tv";

export type FieldSlot = "root" | "label" | "description" | "error";

export const fieldVariants = tv({
  slots: {
    root: "flex flex-col gap-1.5",
    label: "text-pp-md font-medium text-main data-disabled:text-disable",
    description: "text-pp-sm text-assist",
    error: "text-pp-sm text-error",
  },
});
